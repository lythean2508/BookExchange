package com.uit.bookexchange.auth;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import java.util.*;
import org.junit.jupiter.api.*;
import org.springframework.context.annotation.*;
import org.springframework.core.env.MapPropertySource;
import org.springframework.mock.web.MockServletContext;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.FilterChainProxy;
import org.springframework.test.web.servlet.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.support.AnnotationConfigWebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;
import com.uit.bookexchange.user.UserStore;
import com.uit.bookexchange.user.UserStore.User;

class AuthorizationTests {
    AnnotationConfigWebApplicationContext context; MockMvc mvc; UserStore users; TokenService tokens;
    @Configuration @EnableWebSecurity @EnableWebMvc @Import({SecurityConfig.class,com.uit.bookexchange.web.FrontendController.class})
    static class TestConfig {
        @Bean UserStore users() { return mock(UserStore.class); }
        @Bean Probe probe() { return new Probe(); }
    }
    @RestController static class Probe {
        @GetMapping("/api/v1/admin/probe") String admin() { return "ok"; }
        @GetMapping("/api/v1/private/probe") String member() { return "ok"; }
    }
    @BeforeEach void setup() {
        context=new AnnotationConfigWebApplicationContext(); context.setServletContext(new MockServletContext());
        context.getEnvironment().getPropertySources().addFirst(new MapPropertySource("test",Map.of(
            "app.jwt.secret",AuthSecurityTests.SECRET,"app.jwt.issuer","bookexchange","app.cors.origins","http://localhost:5173")));
        context.register(TestConfig.class); context.refresh(); users=context.getBean(UserStore.class);
        tokens=new TokenService(context.getBean(org.springframework.security.oauth2.jwt.JwtEncoder.class),AuthSecurityTests.SECRET,"bookexchange");
        mvc=MockMvcBuilders.webAppContextSetup(context).addFilters(context.getBean(FilterChainProxy.class)).build();
    }
    @AfterEach void close() { context.close(); }
    private String bearer(String role) {
        var user=new User(1,"an@example.com","stored-hash",role,"ACTIVE");
        when(users.byId(1)).thenReturn(Optional.of(user)); return "Bearer "+tokens.issue(user).accessToken();
    }
    @Test void anonymousCannotReadProfile() throws Exception { mvc.perform(get("/api/v1/private/probe")).andExpect(status().isUnauthorized()); }
    @Test void memberCannotAccessAdmin() throws Exception {
        mvc.perform(get("/api/v1/admin/probe").header("Authorization",bearer("MEMBER"))).andExpect(status().isForbidden());
    }
    @Test void adminCanAccessAdmin() throws Exception {
        mvc.perform(get("/api/v1/admin/probe").header("Authorization",bearer("ADMIN"))).andExpect(status().isOk());
    }
    @Test void memberCanAccessProtectedApi() throws Exception {
        mvc.perform(get("/api/v1/private/probe").header("Authorization",bearer("MEMBER"))).andExpect(status().isOk());
    }
    @Test void frontendCanPreflightLoginWithoutToken() throws Exception {
        mvc.perform(options("/api/v1/auth/login")
            .header("Origin","http://localhost:5173")
            .header("Access-Control-Request-Method","POST")
            .header("Access-Control-Request-Headers","content-type"))
            .andExpect(status().isOk())
            .andExpect(header().string("Access-Control-Allow-Origin","http://localhost:5173"));
    }
    @Test void unapprovedOriginIsRejected() throws Exception {
        mvc.perform(options("/api/v1/auth/login")
            .header("Origin","https://unapproved.example")
            .header("Access-Control-Request-Method","POST"))
            .andExpect(status().isForbidden())
            .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
    }
    @Test void frontendDeepLinksServeTheShellWithoutGrantingApiPrivileges() throws Exception {
        for(String path:List.of("/","/auth/login","/posts/42","/profile/me","/admin/reports"))
            mvc.perform(get(path)).andExpect(status().isOk()).andExpect(forwardedUrl("/index.html"));
        mvc.perform(get("/api/v1/admin/probe")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/unknown")).andExpect(status().isUnauthorized());
    }
    @Test void missingStaticAssetDoesNotFallBackToHtml() throws Exception {
        mvc.perform(get("/assets/missing.js")).andExpect(status().isNotFound());
    }
}
