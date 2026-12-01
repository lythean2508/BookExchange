package com.uit.bookexchange.api;

import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

@RestController
public class HealthController {
    private final JdbcTemplate db;
    public HealthController(JdbcTemplate db) { this.db=db; }
    @GetMapping("/api/v1/health")
    public org.springframework.http.ResponseEntity<?> health() {
        try {
            db.queryForObject("SELECT 1",Integer.class);
            return org.springframework.http.ResponseEntity.ok(Map.of("status","UP","database","UP"));
        } catch(org.springframework.dao.DataAccessException e) {
            return org.springframework.http.ResponseEntity.status(503).body(Map.of("status","DOWN","database","DOWN"));
        }
    }
}
