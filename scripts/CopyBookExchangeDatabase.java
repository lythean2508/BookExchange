import java.io.Console;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.*;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;
import java.util.TimeZone;

/** Copies a consistent MySQL snapshot into an empty PostgreSQL schema. */
public class CopyBookExchangeDatabase {
    private static final List<String> TABLES = List.of(
        "roles", "universities", "campuses", "subjects", "users", "account_tokens", "categories", "items",
        "item_images", "exchange_requests", "reviews", "reports", "conversations", "messages", "notifications");
    private static final Calendar UTC = Calendar.getInstance(TimeZone.getTimeZone("UTC"));

    public static void main(String[] args) throws IOException {
        if ((args.length != 4 && args.length != 5) || !args[0].startsWith("jdbc:mysql:") || !args[2].startsWith("jdbc:postgresql:"))
            throw new IllegalArgumentException("Provide MySQL URL/user and PostgreSQL URL/user; passwords are entered separately.");
        Console console = System.console();
        try (Connection source = connect(args[0], args[1], "BOOKEXCHANGE_SOURCE_PASSWORD", "Aiven MySQL", console);
             Connection target = connect(args[2], args[3], "BOOKEXCHANGE_TARGET_PASSWORD", "PostgreSQL", console)) {
            source.setReadOnly(true);
            source.setTransactionIsolation(Connection.TRANSACTION_REPEATABLE_READ);
            source.setAutoCommit(false);
            target.setAutoCommit(false);
            try {
                if (args.length == 5) {
                    String schema = Files.readString(Path.of(args[4])).replaceFirst("(?m)^BEGIN;\r?$", "")
                        .replaceFirst("(?m)^COMMIT;\r?$", "");
                    try (Statement ddl = target.createStatement()) {
                        ddl.execute(schema);
                    }
                }
                copy(source, target);
                target.commit();
                System.out.println("Import committed successfully.");
            } catch (SQLException | RuntimeException failure) {
                target.rollback();
                throw failure;
            } finally {
                source.rollback();
            }
        } catch (SQLException failure) {
            // Some database errors include sensitive row values or connection details.
            System.err.println("Migration stopped. SQLSTATE: " + failure.getSQLState());
            System.exit(1);
        }
    }

    private static Connection connect(String url, String user, String variable, String prompt, Console console)
        throws SQLException {
        String configured = System.getenv(variable);
        if (configured != null) return DriverManager.getConnection(url, user, configured);
        if (console == null) throw new IllegalStateException("Run in a terminal to enter the passwords securely.");
        char[] password = console.readPassword("%s password: ", prompt);
        if (password == null) throw new IllegalStateException("No password entered.");
        try {
            return DriverManager.getConnection(url, user, new String(password));
        } finally {
            Arrays.fill(password, '\0');
        }
    }

    private static void copy(Connection source, Connection target) throws SQLException {
        try (Statement input = source.createStatement(); Statement output = target.createStatement()) {
            output.execute("SET LOCAL search_path TO bookexchange, pg_catalog");
            output.execute("SET LOCAL TIME ZONE 'UTC'");
            output.execute("LOCK TABLE " + String.join(", ", TABLES) + " IN ACCESS EXCLUSIVE MODE");
            output.execute("SET CONSTRAINTS fk_categories_parent DEFERRED");
            for (String table : TABLES) {
                if (count(output, table) != 0)
                    throw new IllegalStateException("Target already contains data in " + table + ". Use a new schema.");
            }
            var copies = new ArrayList<TableCopy>();
            for (int index = 0; index < TABLES.size(); index++) {
                String table = TABLES.get(index);
                // The MySQL schema defines each numeric primary key as the first column.
                try (ResultSet rows = input.executeQuery("SELECT * FROM " + table.toUpperCase(Locale.ROOT) + " ORDER BY 1")) {
                    copies.add(copyTable(target, table, rows));
                } catch (SQLException failure) {
                    System.err.println("Failed table: " + table);
                    throw failure;
                }
                if (count(output, table) != copies.getLast().count())
                    throw new IllegalStateException("Row count does not match for " + table);
            }
            output.execute("SET CONSTRAINTS fk_categories_parent IMMEDIATE");
            for (TableCopy copy : copies) {
                output.execute("ALTER TABLE " + copy.table() + " ALTER COLUMN " + copy.idColumn()
                    + " RESTART WITH " + Math.addExact(copy.maxId(), 1L));
                System.out.printf("%-22s %,d rows verified%n", copy.table(), copy.count());
            }
        }
    }

    private static long count(Statement statement, String table) throws SQLException {
        try (ResultSet row = statement.executeQuery("SELECT COUNT(*) FROM " + table)) {
            row.next();
            return row.getLong(1);
        }
    }

    private record TableCopy(String table, String idColumn, long count, long maxId) {}

    private static TableCopy copyTable(Connection target, String table, ResultSet rows) throws SQLException {
        ResultSetMetaData metadata = rows.getMetaData();
        List<Integer> columns = new ArrayList<>();
        List<String> names = new ArrayList<>();
        for (int index = 1; index <= metadata.getColumnCount(); index++) {
            String name = metadata.getColumnName(index).toLowerCase(Locale.ROOT);
            if ("thumbnail_item_id".equals(name)) continue;
            if (!name.matches("[a-z][a-z_0-9]*")) throw new SQLException("Unexpected column name", "42000");
            names.add(name);
            columns.add(index);
        }
        String placeholders = String.join(",", java.util.Collections.nCopies(names.size(), "?"));
        long count = 0;
        long maxId = 0;
        try (PreparedStatement write = target.prepareStatement(
            "INSERT INTO " + table + " (" + String.join(",", names) + ") VALUES (" + placeholders + ")")) {
            while (rows.next()) {
                for (int index = 0; index < columns.size(); index++) {
                    int column = columns.get(index);
                    write.setObject(index + 1, value(rows, column, names.get(index), metadata.getColumnTypeName(column)));
                }
                write.addBatch();
                maxId = Math.max(maxId, rows.getLong(1));
                if (++count % 250 == 0) write.executeBatch();
            }
            if (count % 250 != 0) write.executeBatch();
        }
        return new TableCopy(table, names.getFirst(), count, maxId);
    }

    private static Object value(ResultSet rows, int column, String name, String mysqlType) throws SQLException {
        if (name.equals("is_read") || name.equals("is_thumbnail")) return rows.getBoolean(column);
        if (mysqlType.equals("TIMESTAMP") || mysqlType.equals("DATETIME")) {
            Timestamp value = rows.getTimestamp(column, UTC);
            return value == null ? null : OffsetDateTime.ofInstant(value.toInstant(), ZoneOffset.UTC);
        }
        return rows.getObject(column);
    }
}
