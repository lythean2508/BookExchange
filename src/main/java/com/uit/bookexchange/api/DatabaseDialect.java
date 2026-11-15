package com.uit.bookexchange.api;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class DatabaseDialect {
    private final boolean postgres;

    public DatabaseDialect(@Value("${spring.datasource.url}") String jdbcUrl) {
        this.postgres = jdbcUrl.startsWith("jdbc:postgresql:");
    }

    public boolean postgres() {
        return postgres;
    }

    public String itemSearchCondition() {
        if (postgres) {
            return """
                to_tsvector('simple', bookexchange.search_text(i.title || ' ' || i.description))
                    @@ websearch_to_tsquery('simple', bookexchange.search_text(?))
                """;
        }
        return "MATCH(i.title,i.description) AGAINST (? IN NATURAL LANGUAGE MODE)";
    }
}
