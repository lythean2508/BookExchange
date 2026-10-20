package com.uit.bookexchange.exchange;

import static com.uit.bookexchange.api.SqlSupport.id;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import com.uit.bookexchange.api.ApiException;

@Component
public class TradeGuard {
    private final JdbcTemplate db;
    public TradeGuard(JdbcTemplate db) { this.db=db; }
    public Map<Long,Map<String,Object>> lockItems(long target,Long offered) {
        var result=new LinkedHashMap<Long,Map<String,Object>>();
        var ids=new TreeSet<Long>(); ids.add(target); if(offered!=null)ids.add(offered);
        for(long key:ids) {
            var rows=db.queryForList("SELECT * FROM ITEMS WHERE item_id=? FOR UPDATE",key);
            if(rows.isEmpty()) throw new ApiException(HttpStatus.NOT_FOUND,"Không tìm thấy bài đăng.");
            result.put(key,rows.getFirst());
        }
        return result;
    }
    public void active(long user) {
        if(db.queryForObject("SELECT COUNT(*) FROM USERS WHERE user_id=? AND status='ACTIVE'",Long.class,user)!=1)
            throw new ApiException(HttpStatus.CONFLICT,"Một bên giao dịch không còn hoạt động.");
    }
    public void available(Map<String,Object> item) {
        if(!"AVAILABLE".equals(item.get("status")))
            throw new ApiException(HttpStatus.CONFLICT,"Món đồ không còn khả dụng.");
    }
    public void cancelPending(long item) {
        db.update("UPDATE EXCHANGE_REQUESTS SET status='CANCELLED' WHERE status='PENDING' AND (target_item_id=? OR offered_item_id=?)",item,item);
    }
    public void cancelCompetitors(Collection<Long> items,long selected) {
        for(long item:items) db.update("UPDATE EXCHANGE_REQUESTS SET status='CANCELLED' WHERE status='PENDING' AND request_id<>? AND (target_item_id=? OR offered_item_id=?)",selected,item,item);
    }
}
