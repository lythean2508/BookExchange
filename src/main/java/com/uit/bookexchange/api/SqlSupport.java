package com.uit.bookexchange.api;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Map;
import java.util.Objects;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;

public final class SqlSupport {
    private SqlSupport() {}
    public static long id(Map<String,Object> row,String column) { return ((Number)row.get(column)).longValue(); }
    public static Object time(Object value) {
        if(value instanceof Timestamp t)return t.toInstant();
        // MySQL DATETIME is returned as LocalDateTime. Connections store these values in UTC.
        if(value instanceof LocalDateTime t)return t.toInstant(ZoneOffset.UTC);
        return value;
    }
    public static void page(int page,int size) {
        if(page<0 || page>100000 || size<1 || size>50) throw ApiException.bad("page từ 0–100000; size từ 1–50.");
    }
    public static long insert(JdbcTemplate db,String keyColumn,String sql,Object... args) {
        var key=new GeneratedKeyHolder();
        db.update(c -> {
            var s=c.prepareStatement(sql,new String[]{keyColumn});
            for(int i=0;i<args.length;i++) s.setObject(i+1,args[i]);
            return s;
        },key);
        return Objects.requireNonNull(key.getKey()).longValue();
    }
}
