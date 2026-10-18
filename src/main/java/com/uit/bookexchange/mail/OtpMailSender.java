package com.uit.bookexchange.mail;

/** Sends an OTP message or throws ApiException, causing the calling transaction to roll back. */
@FunctionalInterface
public interface OtpMailSender {
    void send(String recipient, String subject, String text);
}
