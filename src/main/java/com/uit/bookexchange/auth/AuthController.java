package com.uit.bookexchange.auth;

import java.util.Map;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import com.uit.bookexchange.api.ApiException;
import com.uit.bookexchange.auth.AuthDtos.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final AuthService service;
    public AuthController(AuthService service) { this.service=service; }
    private Map<String,String> message(String text) { return Map.of("message",text); }
    @PostMapping("/register") @ResponseStatus(HttpStatus.CREATED)
    public Object register(@Valid @RequestBody Register r) { service.register(r); return message("Đăng ký thành công. Kiểm tra email để xác minh tài khoản."); }
    @PostMapping("/login")
    public Object login(@Valid @RequestBody Login r) { return service.login(r); }
    @PostMapping("/verify-email")
    public Object verify(@Valid @RequestBody Verify r) {
        if (!service.verify(r)) throw ApiException.bad("Mã không hợp lệ hoặc hết hạn. Nếu nhập sai, cần yêu cầu mã mới.");
        return message("Email đã được xác minh.");
    }
    @PostMapping("/resend-verification")
    public Object resend(@Valid @RequestBody EmailRequest r) { service.requestOtp(r.email(),"VERIFY_EMAIL"); return generic(); }
    @PostMapping("/forgot-password")
    public Object forgot(@Valid @RequestBody EmailRequest r) { service.requestOtp(r.email(),"RESET_PASSWORD"); return generic(); }
    @PostMapping("/reset-password")
    public Object reset(@Valid @RequestBody Reset r) {
        if (!service.reset(r)) throw ApiException.bad("Mã không hợp lệ hoặc hết hạn. Nếu nhập sai, cần yêu cầu mã mới.");
        return message("Đã đặt lại mật khẩu. Hãy đăng nhập lại.");
    }
    private Object generic() { return message("Nếu tài khoản phù hợp, mã đã được gửi qua email. Chờ ít nhất 60 giây trước khi yêu cầu lại."); }
}
