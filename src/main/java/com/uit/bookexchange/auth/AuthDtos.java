package com.uit.bookexchange.auth;

import jakarta.validation.constraints.*;

public class AuthDtos {
    public record GoogleRegister(
        @NotBlank @Size(max=36) String registrationToken,
        @NotBlank @Size(min=2,max=100) String fullName,
        @NotBlank @Size(min=4,max=30) String studentCode,
        @Positive long universityId, @Positive long campusId,
        @AssertTrue boolean acceptedTerms) {
        public GoogleRegister {
            fullName = com.uit.bookexchange.api.InputText.clean(fullName);
            studentCode = com.uit.bookexchange.api.InputText.clean(studentCode);
        }
    }
    public record Register(@NotBlank @Email @Size(max=254) String email,
        @NotBlank @Size(min=10,max=72) String password,
        @NotBlank @Size(max=100) String fullName, @NotBlank @Size(max=30) String studentCode,
        @Positive long universityId, @Positive Long campusId) {
        public Register {
            fullName = com.uit.bookexchange.api.InputText.clean(fullName);
            studentCode = com.uit.bookexchange.api.InputText.clean(studentCode);
        }
    }
    public record Login(@NotBlank @Email @Size(max=254) String email, @NotBlank @Size(max=72) String password) {}
    public record EmailRequest(@NotBlank @Email @Size(max=254) String email) {}
    public record Verify(@NotBlank @Email @Size(max=254) String email, @Pattern(regexp="[0-9]{6}") @NotNull String otp) {}
    public record Reset(@NotBlank @Email @Size(max=254) String email, @Pattern(regexp="[0-9]{6}") @NotNull String otp,
        @NotBlank @Size(min=10,max=72) String newPassword) {}
    public record ChangePassword(@NotBlank @Size(max=72) String currentPassword,
        @NotBlank @Size(min=10,max=72) String newPassword) {}
}
