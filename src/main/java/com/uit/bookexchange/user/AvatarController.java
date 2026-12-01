package com.uit.bookexchange.user;

import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.uit.bookexchange.item.ImageStorage;

@RestController
class AvatarController {
    private final AvatarService avatars;
    private final ImageStorage images;

    AvatarController(AvatarService avatars, ImageStorage images) {
        this.avatars = avatars;
        this.images = images;
    }

    @PostMapping(value = "/api/v1/me/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    UserStore.Profile upload(@AuthenticationPrincipal Jwt jwt, @RequestPart("file") MultipartFile file) {
        return avatars.replace(Long.parseLong(jwt.getSubject()), images.compressAvatar(file));
    }

    @DeleteMapping("/api/v1/me/avatar")
    UserStore.Profile delete(@AuthenticationPrincipal Jwt jwt) {
        return avatars.remove(Long.parseLong(jwt.getSubject()));
    }

    @GetMapping("/api/v1/users/{userId}/avatar/{version:[a-f0-9-]{36}}.jpg")
    ResponseEntity<byte[]> read(@PathVariable long userId, @PathVariable String version) {
        return ResponseEntity.ok().contentType(MediaType.IMAGE_JPEG)
            .cacheControl(CacheControl.noCache()).header("X-Content-Type-Options", "nosniff")
            .body(avatars.read(userId, version));
    }
}
