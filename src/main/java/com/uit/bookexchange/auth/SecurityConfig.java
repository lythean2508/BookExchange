package com.uit.bookexchange.auth;

import java.util.*;
import javax.crypto.spec.SecretKeySpec;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.*;
import org.springframework.web.filter.CorsFilter;
import org.springframework.web.filter.OncePerRequestFilter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import com.uit.bookexchange.user.UserStore;

@Configuration
public class SecurityConfig {
    private static void error(jakarta.servlet.http.HttpServletResponse response, int status) throws java.io.IOException {
        response.setStatus(status);
        if (status == 401) response.setHeader("WWW-Authenticate", "Bearer");
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write(status == 401 ? "{\"message\":\"Cần đăng nhập bằng token hợp lệ.\"}" : "{\"message\":\"Không đủ quyền truy cập.\"}");
    }
    @Bean PasswordEncoder passwords() { return new BCryptPasswordEncoder(12); }
    @Bean JwtEncoder encoder(@Value("${app.jwt.secret}") String secret) {
        return new NimbusJwtEncoder(new ImmutableSecret<>(Secrets.key(secret)));
    }
    @Bean JwtDecoder decoder(@Value("${app.jwt.secret}") String secret, @Value("${app.jwt.issuer}") String issuer, UserStore users) {
        var decoder=NimbusJwtDecoder.withSecretKey(new SecretKeySpec(Secrets.key(secret),"HmacSHA256")).macAlgorithm(MacAlgorithm.HS256).build();
        OAuth2TokenValidator<Jwt> account = jwt -> {
            try {
                var user=users.byId(Long.parseLong(jwt.getSubject())).orElseThrow();
                if ("ACTIVE".equals(user.status()) && Secrets.same(jwt.getClaimAsString("ver"),Secrets.hmac(secret,user.password())) && user.role().equals(jwt.getClaimAsString("role")))
                    return OAuth2TokenValidatorResult.success();
            } catch (NoSuchElementException | IllegalArgumentException ignored) {}
            return OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token","Tài khoản hoặc token không còn hợp lệ.",null));
        };
        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(JwtValidators.createDefaultWithIssuer(issuer),account));
        return decoder;
    }
    @Bean SecurityFilterChain security(HttpSecurity http,
        @Value("${APP_DB_MIGRATION_READ_ONLY:false}") boolean migrationReadOnly) throws Exception {
        if (migrationReadOnly) {
            http.addFilterAfter(new OncePerRequestFilter() {
                @Override
                protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
                    throws ServletException, IOException {
                    if (Set.of("GET", "HEAD", "OPTIONS").contains(request.getMethod())
                        || ("POST".equals(request.getMethod()) && "/api/v1/auth/login".equals(request.getServletPath()))) {
                        chain.doFilter(request, response);
                        return;
                    }
                    response.setStatus(503);
                    response.setContentType("application/json;charset=UTF-8");
                    response.getWriter().write("{\"message\":\"Tạm dừng ghi dữ liệu để chuyển cơ sở dữ liệu. Vui lòng thử lại sau.\"}");
                }
            }, CorsFilter.class);
        }
        return http.csrf(c -> c.disable()).cors(c -> {}).sessionManagement(c -> c.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .addFilterBefore(new AuthRateLimitFilter(), org.springframework.security.web.access.intercept.AuthorizationFilter.class)
            .exceptionHandling(e -> e.authenticationEntryPoint((r,s,x) -> error(s,401)).accessDeniedHandler((r,s,x) -> error(s,403)))
            .authorizeHttpRequests(a -> a
                .requestMatchers(HttpMethod.POST,"/api/v1/auth/register","/api/v1/auth/login","/api/v1/auth/verify-email","/api/v1/auth/resend-verification","/api/v1/auth/forgot-password","/api/v1/auth/reset-password").permitAll()
                .requestMatchers(HttpMethod.GET,"/api/v1/health").permitAll()
                .requestMatchers(HttpMethod.GET,"/ws/chat").permitAll()
                .requestMatchers(HttpMethod.GET,"/api/v1/items","/api/v1/items/**","/api/v1/item-catalog").permitAll()
                .requestMatchers(HttpMethod.GET,"/docs/index.html","/docs/openapi.json","/docs/local-defaults").permitAll()
                .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated())
            .oauth2ResourceServer(o -> o.authenticationEntryPoint((r,s,x) -> error(s,401)).accessDeniedHandler((r,s,x) -> error(s,403)).jwt(j -> j.jwtAuthenticationConverter(jwt ->
                new JwtAuthenticationToken(jwt,List.of(new SimpleGrantedAuthority("ROLE_"+jwt.getClaimAsString("role")))))))
            .build();
    }
    @Bean CorsConfigurationSource corsConfigurationSource(@Value("${app.cors.origins}") String origins) {
        var c=new CorsConfiguration(); c.setAllowedOrigins(Arrays.stream(origins.split(",")).map(String::trim).filter(v -> !v.isBlank()).toList());
        c.setAllowedMethods(List.of("GET","POST","PATCH","PUT","DELETE","OPTIONS"));
        c.setAllowedHeaders(List.of("Authorization","Content-Type"));
        var source=new UrlBasedCorsConfigurationSource(); source.registerCorsConfiguration("/api/**",c); return source;
    }
}
