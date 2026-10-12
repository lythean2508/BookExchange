package com.uit.bookexchange.api;

import org.springframework.http.HttpStatus;

public class ApiException extends RuntimeException {
    public final HttpStatus status;
    public ApiException(HttpStatus status, String message) { super(message); this.status = status; }
    public static ApiException bad(String message) { return new ApiException(HttpStatus.BAD_REQUEST, message); }
    public static ApiException unauthorized() { return new ApiException(HttpStatus.UNAUTHORIZED, "Thông tin xác thực không hợp lệ."); }
}
