package com.uit.bookexchange.moderation;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import com.uit.bookexchange.api.ApiException;

@RestController
@RequestMapping("/api/v1/admin/dashboard")
public class DashboardController {
    private final JdbcTemplate db;

    public DashboardController(JdbcTemplate db) {
        this.db = db;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public Map<String,Object> summary(@RequestParam(defaultValue="30") int days, @RequestParam(defaultValue="10") int top) {
        if (days < 1 || days > 90 || top < 1 || top > 20)
            throw ApiException.bad("days từ 1–90, top từ 1–20.");
        Instant to = Instant.now();
        Instant from = to.minus(days, ChronoUnit.DAYS);
        Timestamp start = Timestamp.from(from);
        Timestamp end = Timestamp.from(to);

        long newItems = db.queryForObject("SELECT COUNT(*) FROM ITEMS WHERE created_at>=? AND created_at<?",
            Long.class, start, end);
        long pendingItems = db.queryForObject("SELECT COUNT(*) FROM ITEMS WHERE status='PENDING'", Long.class);
        var reportCounts = db.queryForMap("""
            SELECT COUNT(*) AS "openReports", COUNT(DISTINCT CASE WHEN target_type='ITEM' THEN target_id END) AS "reportedItems"
            FROM REPORTS WHERE status IN ('OPEN','IN_REVIEW')
            """);
        var exchanges = db.queryForMap("""
            SELECT COUNT(*) AS total, COUNT(CASE WHEN status='COMPLETED' THEN 1 END) AS completed
            FROM EXCHANGE_REQUESTS WHERE created_at>=? AND created_at<?
            """, start, end);
        long total = ((Number)exchanges.get("total")).longValue();
        long completed = ((Number)exchanges.get("completed")).longValue();
        BigDecimal rate = total == 0 ? new BigDecimal("0.00")
            : BigDecimal.valueOf(completed).movePointRight(2).divide(BigDecimal.valueOf(total), 2, RoundingMode.HALF_UP);
        var topSubjects = db.queryForList("""
            SELECT s.subject_id AS "subjectId", s.university_id AS "universityId", s.subject_code AS "subjectCode",
                s.subject_name AS "subjectName", COUNT(*) AS "itemCount"
            FROM ITEMS i JOIN SUBJECTS s ON s.subject_id=i.subject_id
            WHERE i.created_at>=? AND i.created_at<? AND i.status IN ('AVAILABLE','RESERVED','COMPLETED')
            GROUP BY s.subject_id,s.university_id,s.subject_code,s.subject_name
            ORDER BY COUNT(*) DESC,s.subject_id LIMIT ?
            """, start, end, top);
        var result=new java.util.LinkedHashMap<String,Object>();
        result.putAll(Map.of("from",from,"to",to,"newItems",newItems,"pendingItems",pendingItems,
            "openReports",reportCounts.get("openReports"),"reportedItems",reportCounts.get("reportedItems"),
            "exchangeRequests",total,"completedExchanges",completed,"exchangeSuccessRate",rate,"topSubjects",topSubjects));
        long newMembers=db.queryForObject("SELECT COUNT(*) FROM USERS WHERE created_at>=? AND created_at<?",Long.class,start,end);
        long gifts=db.queryForObject("SELECT COUNT(*) FROM ITEMS WHERE trade_type='GIVEAWAY' AND created_at>=? AND created_at<?",Long.class,start,end);
        result.put("newMembers",newMembers);result.put("giveawayItems",gifts);
        result.put("giveawayShare",newItems==0?BigDecimal.ZERO:BigDecimal.valueOf(gifts).movePointRight(2).divide(BigDecimal.valueOf(newItems),2,RoundingMode.HALF_UP));
        result.put("dailyItems",db.queryForList("SELECT CAST(created_at AS DATE) AS day,COUNT(*) AS count FROM ITEMS WHERE created_at>=? AND created_at<? GROUP BY CAST(created_at AS DATE) ORDER BY CAST(created_at AS DATE)",start,end));
        return result;
    }
}
