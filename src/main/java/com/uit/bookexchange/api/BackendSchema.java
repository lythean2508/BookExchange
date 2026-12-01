package com.uit.bookexchange.api;

import java.nio.file.Files;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.ConnectionCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ScriptUtils;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Value;
import com.uit.bookexchange.item.ImageStorage;

/** Migration cộng thêm, có khóa giữa các instance; không thay dữ liệu tài khoản. */
@Component @Order(-30)
public class BackendSchema implements ApplicationRunner {
    private final JdbcTemplate db;
    private final DatabaseDialect dialect;
    private final ImageStorage storage;
    private final boolean enabled;
    public BackendSchema(JdbcTemplate db, DatabaseDialect dialect, ImageStorage storage,
        @Value("${app.database.extensions.enabled:true}") boolean enabled) {
        this.db=db; this.dialect=dialect; this.storage=storage; this.enabled=enabled;
    }
    @Override public void run(ApplicationArguments args) {
        if(dialect.postgres()&&!"bookexchange".equals(db.queryForObject("SELECT current_schema()",String.class)))
            throw new IllegalStateException("PostgreSQL cần currentSchema=bookexchange trước khi chạy migration; chưa thay đổi schema khác.");
        if (enabled) db.execute((ConnectionCallback<Void>) connection -> {
            String lock=dialect.postgres()?"SELECT pg_advisory_lock(72511262026)":"SELECT GET_LOCK('bookexchange_backend_extensions',30)";
            String unlock=dialect.postgres()?"SELECT pg_advisory_unlock(72511262026)":"SELECT RELEASE_LOCK('bookexchange_backend_extensions')";
            try (var statement=connection.createStatement(); var result=statement.executeQuery(lock)) {
                if (!dialect.postgres() && (!result.next() || result.getInt(1)!=1))
                    throw new IllegalStateException("Không lấy được khóa migration backend.");
            }
            try {
                ScriptUtils.executeSqlScript(connection,new ClassPathResource("db/backend-completion-"+(dialect.postgres()?"postgres":"mysql")+".sql"));
            } finally { try(var statement=connection.createStatement()){statement.execute(unlock);} }
            return null;
        });
        // Các ảnh cũ còn trên ổ đĩa được sao lưu vào DB, giữ nguyên URL/imageId.
        // Ảnh đã mất trên Render trước migration không thể phục hồi từ metadata.
        long cursor=0;
        while (true) {
            var rows=db.queryForList("""
                SELECT i.image_id,i.image_url FROM ITEM_IMAGES i
                LEFT JOIN ITEM_IMAGE_CONTENTS b ON b.image_id=i.image_id
                WHERE b.image_id IS NULL AND i.image_id>? ORDER BY i.image_id LIMIT 100
                """,cursor);
            if(rows.isEmpty()) break;
            for(var row:rows) {
                cursor=((Number)row.get("image_id")).longValue();
                String name=(String)row.get("image_url");
                if(name==null||!name.matches("[a-f0-9-]{36}\\.jpg"))continue;
                var path=storage.resolve(name);
                try {
                    if(Files.isRegularFile(path) && Files.size(path)>0 && Files.size(path)<=5*1024*1024) {
                        String sql=dialect.postgres()?"INSERT INTO ITEM_IMAGE_CONTENTS(image_id,image_data) VALUES(?,?) ON CONFLICT DO NOTHING":
                            "INSERT IGNORE INTO ITEM_IMAGE_CONTENTS(image_id,image_data) VALUES(?,?)";
                        db.update(sql,cursor,Files.readAllBytes(path));
                    }
                } catch(java.io.IOException e) {
                    org.slf4j.LoggerFactory.getLogger(getClass()).warn("Chưa sao lưu được ảnh cũ {} vào database",cursor);
                }
            }
        }
    }
}
