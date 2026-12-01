package com.uit.bookexchange.api;

import org.junit.jupiter.api.Test;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.jdbc.core.JdbcTemplate;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class HealthTests {
    @Test void healthyDatabaseReturns200(){
        var db=mock(JdbcTemplate.class);when(db.queryForObject("SELECT 1",Integer.class)).thenReturn(1);
        var response=new HealthController(db).health();
        assertEquals(200,response.getStatusCode().value());assertEquals("UP",((java.util.Map<?,?>)response.getBody()).get("database"));
    }
    @Test void databaseOutageReturns503WithoutConnectionDetails(){
        var db=mock(JdbcTemplate.class);when(db.queryForObject("SELECT 1",Integer.class))
            .thenThrow(new DataAccessResourceFailureException("secret database connection information"));
        var response=new HealthController(db).health();
        assertEquals(503,response.getStatusCode().value());assertFalse(response.getBody().toString().contains("secret"));
    }
}
