package com.uit.bookexchange.api;

import java.sql.Statement;
import java.sql.Timestamp;
import java.util.Map;
import java.util.Objects;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;

public final class SqlSupport {
    private SqlSupport() {}
    public static long id(Map<String,Object> row,String column) { return ((Number)row.get(column)).longValue(); }
    public static Object time(Object value) { return value instanceof Timestamp t ? t.toInstant() : value; }
    public static void page(int page,int size) {
        if(page<0 || page>100000 || size<1 || size>50) throw ApiException.bad("page từ 0–100000; size từ 1–50.");
    }
    public static long insert(JdbcTemplate db,String sql,Object... args) {
        var key=new GeneratedKeyHolder();
        db.update(c -> {
            var s=c.prepareStatement(sql,Statement.RETURN_GENERATED_KEYS);
            for(int i=0;i<args.length;i++) s.setObject(i+1,args[i]);
            return s;
        },key);
        return Objects.requireNonNull(key.getKey()).longValue();
    }
}
