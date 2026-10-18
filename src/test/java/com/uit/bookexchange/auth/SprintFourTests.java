package com.uit.bookexchange.auth;

import static org.junit.jupiter.api.Assertions.*;
import java.time.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import com.uit.bookexchange.api.ApiException;

class SprintFourTests {
    @Test void personalEmailModeAllowsPersonalAndSchoolMailWithNoDomainMap() {
        var policy = new SchoolEmailPolicy("");
        var environment = new org.springframework.mock.env.MockEnvironment()
            .withProperty("app.registration.allow-personal-email","true");
        environment.setActiveProfiles("render");
        org.springframework.test.util.ReflectionTestUtils.setField(policy,"environment",environment);
        for (String email : new String[]{"an@gmail.com","an@outlook.com","an@gm.uit.edu.vn"})
            assertDoesNotThrow(() -> policy.validate(1,email));
        environment.setProperty("app.registration.allow-personal-email","false");
        assertThrows(ApiException.class, () -> policy.validate(1,"an@gmail.com"));
    }
    @Test void gmailExceptionRequiresLocalProfileAndExplicitFlag() {
        var policy = new SchoolEmailPolicy("");
        var environment = new org.springframework.mock.env.MockEnvironment();
        org.springframework.test.util.ReflectionTestUtils.setField(policy,"environment",environment);
        environment.setProperty("app.dev.allow-gmail","true");
        environment.setActiveProfiles("production");
        assertThrows(ApiException.class, () -> policy.validate(1,"an@gmail.com"));
        environment.setActiveProfiles("local");
        assertDoesNotThrow(() -> policy.validate(1,"an@gmail.com"));
        assertThrows(ApiException.class, () -> policy.validate(1,"an@gmail.com.attacker.test"));
        environment.setProperty("app.dev.allow-gmail","false");
        assertThrows(ApiException.class, () -> policy.validate(1,"an@gmail.com"));
    }
    @Test void schoolEmailUsesExactDomainAndSelectedSchool() {
        var policy = new SchoolEmailPolicy("1=student.test,alumni.test;2=other.test");
        assertDoesNotThrow(() -> policy.validate(1,"AN@STUDENT.TEST"));
        assertDoesNotThrow(() -> policy.validate(1,"an@alumni.test"));
        assertThrows(ApiException.class, () -> policy.validate(1,"an@student.test.attacker.test"));
        assertThrows(ApiException.class, () -> policy.validate(1,"an@other.test"));
        assertThrows(ApiException.class, () -> policy.validate(1,"an@sub.student.test"));
    }
    @Test void missingDomainConfigurationFailsClosed() {
        assertEquals(503, assertThrows(ApiException.class,
            () -> new SchoolEmailPolicy("").validate(1,"an@student.test")).status.value());
    }
    @Test void invalidDomainConfigurationRejected() {
        assertThrows(IllegalArgumentException.class, () -> new SchoolEmailPolicy("1=student.test;1=other.test"));
        assertThrows(IllegalArgumentException.class, () -> new SchoolEmailPolicy("1=*.test"));
    }
    @Test void rateLimitConcurrentRequestsCannotExceedThirty() {
        var filter = new AuthRateLimitFilter(Clock.fixed(Instant.EPOCH,ZoneOffset.UTC));
        var accepted = new AtomicInteger();
        IntStream.range(0,100).parallel().forEach(i -> {
            if (filter.retryAfter("127.0.0.1") == 0) accepted.incrementAndGet();
        });
        assertEquals(30,accepted.get());
        assertEquals(900,filter.retryAfter("127.0.0.1"));
        assertEquals(0,filter.retryAfter("127.0.0.2"));
    }
    @Test void rateLimitExpiresAndRecovers() {
        var clock = org.mockito.Mockito.mock(Clock.class);
        org.mockito.Mockito.when(clock.instant()).thenReturn(Instant.EPOCH);
        var filter = new AuthRateLimitFilter(clock);
        for (int i=0;i<30;i++) assertEquals(0,filter.retryAfter("ip"));
        assertEquals(900,filter.retryAfter("ip"));
        org.mockito.Mockito.when(clock.instant()).thenReturn(Instant.EPOCH.plusSeconds(900));
        assertEquals(0,filter.retryAfter("ip"));
    }
}
