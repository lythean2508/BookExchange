package com.uit.bookexchange.web;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/** Only UI routes fall back to React. API, docs and assets keep their own status codes. */
@Controller
public class FrontendController {
    @GetMapping({"/", "/login", "/register", "/verify-otp", "/forgot-password", "/reset-password",
        "/auth/**", "/posts", "/posts/**", "/profile", "/profile/**", "/my-offers", "/chat",
        "/admin", "/admin/**"})
    public String index() { return "forward:/index.html"; }
}
