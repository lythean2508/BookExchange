package com.uit.bookexchange.admin;

import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import com.uit.bookexchange.api.*;

@Service
public class AdminAuditService {
    private final JdbcTemplate db;
    public AdminAuditService(JdbcTemplate db) {this.db=db;}
    @Transactional(propagation=Propagation.MANDATORY)
    public void record(long actor,String action,String type,Long target,String summary) {
        db.update("INSERT INTO AUDIT_LOGS(actor_id,action,target_type,target_id,summary) VALUES(?,?,?,?,?)",actor,action,type,target,summary);
    }
    @Transactional(readOnly=true)
    public Map<String,Object> list(Long actor,String action,int page,int size) {
        SqlSupport.page(page,size);
        if(action!=null && action.length()>64) throw ApiException.bad("action tối đa 64 ký tự.");
        var args=new ArrayList<Object>(); var where=new StringBuilder(" WHERE 1=1");
        if(actor!=null){where.append(" AND l.actor_id=?");args.add(actor);}
        if(action!=null&&!action.isBlank()){where.append(" AND l.action=?");args.add(action.strip().toUpperCase(Locale.ROOT));}
        long total=db.queryForObject("SELECT COUNT(*) FROM AUDIT_LOGS l"+where,Long.class,args.toArray());
        args.add(size);args.add((long)page*size);
        var rows=db.queryForList("""
            SELECT l.log_id AS "logId",l.actor_id AS "actorId",u.full_name AS "actorName",
                l.action,l.target_type AS "targetType",l.target_id AS "targetId",l.summary,l.created_at AS "createdAt"
            FROM AUDIT_LOGS l JOIN USERS u ON u.user_id=l.actor_id
            """+where+" ORDER BY l.log_id DESC LIMIT ? OFFSET ?",args.toArray());
        return Map.of("content",rows,"page",page,"size",size,"totalElements",total,"totalPages",(total+size-1)/size);
    }
}
