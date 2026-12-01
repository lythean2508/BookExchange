package com.uit.bookexchange.auth;

import java.time.Instant;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;
import com.uit.bookexchange.user.UserStore.User;

@Service
public class TokenService {
    private final JwtEncoder encoder;
    private final String secret;
    private final String issuer;
    public TokenService(JwtEncoder encoder, @Value("${app.jwt.secret}") String secret, @Value("${app.jwt.issuer}") String issuer) {
        this.encoder=encoder; this.secret=secret; this.issuer=issuer;
    }
    public static String accountVersion(String secret,User u) {
        return Secrets.hmac(secret,u.password()+(u.authVersion()==0?"":"\0"+u.authVersion()));
    }
    public String version(User u) { return accountVersion(secret,u); }
    public record Token(String accessToken, String tokenType, long expiresIn) {}
    public Token issue(User u) {
        var now=Instant.now();
        var claims=JwtClaimsSet.builder().issuer(issuer).subject(Long.toString(u.id()))
            .issuedAt(now).expiresAt(now.plusSeconds(3600)).claim("role", u.role()).claim("ver",version(u)).build();
        return new Token(encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(),claims)).getTokenValue(),"Bearer",3600);
    }
}
