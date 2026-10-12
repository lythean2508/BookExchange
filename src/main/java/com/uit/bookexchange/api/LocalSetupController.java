package com.uit.bookexchange.api;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;

@RestController @Profile("local")
public class LocalSetupController {
    private final LocalSetup setup;
    private final String email;
    public LocalSetupController(LocalSetup setup, @Value("${spring.mail.username:}") String email) {
        this.setup=setup; this.email=email;
    }
    @GetMapping("/docs/local-defaults")
    public Object defaults() { return setup.defaults(email); }
}
