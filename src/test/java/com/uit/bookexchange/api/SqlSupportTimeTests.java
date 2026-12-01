package com.uit.bookexchange.api;

import static org.assertj.core.api.Assertions.assertThat;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Test;

class SqlSupportTimeTests {
    @Test void mysqlDatetimeAndSqlTimestampRepresentTheSameUtcAppointment() {
        var expected=Instant.parse("2026-12-02T08:00:00Z");
        assertThat(SqlSupport.time(LocalDateTime.parse("2026-12-02T08:00:00"))).isEqualTo(expected);
        assertThat(SqlSupport.time(Timestamp.from(expected))).isEqualTo(expected);
    }
    @Test void missingTimesAndOtherValuesStayUnchanged() {
        assertThat(SqlSupport.time(null)).isNull();
        assertThat(SqlSupport.time("meeting" )).isEqualTo("meeting");
        assertThat(SqlSupport.time(3)).isEqualTo(3);
    }
}
