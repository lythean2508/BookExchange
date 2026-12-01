package com.uit.bookexchange.item;

import java.math.BigDecimal;
import java.util.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
public class ItemController {
    private final ItemService service;
    public ItemController(ItemService service) { this.service=service; }
    private Long user(Jwt jwt) { return jwt==null?null:Long.valueOf(jwt.getSubject()); }
    private boolean admin(Jwt jwt) { return jwt!=null && "ADMIN".equals(jwt.getClaimAsString("role")); }
    @PostMapping("/api/v1/items") @ResponseStatus(HttpStatus.CREATED)
    public Object create(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody ItemRequest r) {return service.create(user(jwt),r);}
    @PutMapping("/api/v1/items/{id}")
    public Object update(@PathVariable long id,@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody ItemRequest r) {return service.update(id,user(jwt),r);}
    @DeleteMapping("/api/v1/items/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void hide(@PathVariable long id,@AuthenticationPrincipal Jwt jwt) {service.hide(id,user(jwt));}
    @GetMapping("/api/v1/items/{id}")
    public Object detail(@PathVariable long id,@AuthenticationPrincipal Jwt jwt) {return service.detail(id,user(jwt),admin(jwt));}
    @GetMapping("/api/v1/items")
    public Object search(@RequestParam(required=false) String q,@RequestParam(required=false) Long categoryId,
        @RequestParam(required=false) Long subjectId,@RequestParam(required=false) Long universityId,
        @RequestParam(required=false) Long campusId,@RequestParam(required=false) ItemRequest.TradeType tradeType,
        @RequestParam(required=false) BigDecimal minPrice,@RequestParam(required=false) BigDecimal maxPrice,
        @RequestParam(required=false) Integer minCondition,@RequestParam(defaultValue="0") int page,
        @RequestParam(defaultValue="20") int size,@RequestParam(defaultValue="newest") String sort,
        @RequestParam(required=false) Long authorId,@RequestParam(required=false) String subjectCode) {
        return service.search(q,categoryId,subjectId,universityId,campusId,tradeType,minPrice,maxPrice,minCondition,page,size,sort,null,null,authorId,subjectCode);
    }
    @GetMapping("/api/v1/me/items")
    public Object mine(@AuthenticationPrincipal Jwt jwt,@RequestParam(required=false) String status,
        @RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size) {
        return service.search(null,null,null,null,null,null,null,null,null,page,size,"newest",user(jwt),status);
    }
    @PostMapping(value="/api/v1/items/{id}/images",consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public Object upload(@PathVariable long id,@AuthenticationPrincipal Jwt jwt,@RequestPart("files") List<MultipartFile> files) {return service.upload(id,user(jwt),files);}
    @DeleteMapping("/api/v1/items/{id}/images/{imageId}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteImage(@PathVariable long id,@PathVariable long imageId,@AuthenticationPrincipal Jwt jwt) {service.deleteImage(id,imageId,user(jwt));}
    @PutMapping("/api/v1/items/{id}/images/{imageId}/thumbnail") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void thumbnail(@PathVariable long id,@PathVariable long imageId,@AuthenticationPrincipal Jwt jwt) {service.thumbnail(id,imageId,user(jwt));}
    @GetMapping("/api/v1/items/{id}/images/{imageId}/content")
    public ResponseEntity<?> content(@PathVariable long id,@PathVariable long imageId,@AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).contentType(MediaType.IMAGE_JPEG)
            .header("X-Content-Type-Options","nosniff").body(service.content(id,imageId,user(jwt),admin(jwt)));
    }
    public record Moderation(@NotNull Boolean approve,@Size(max=500) String reason) {
        public Moderation {
            reason = com.uit.bookexchange.api.InputText.clean(reason);
        }
    }
    public record BatchModeration(@NotEmpty @Size(max=20) List<@NotNull @Positive Long> ids,
        @NotNull @Pattern(regexp="approve|reject") String decision,
        @Size(max=10) List<@NotBlank @Size(max=500) String> reasons,@Size(max=500) String note) {}
    @PutMapping("/api/v1/admin/items/batch/moderation")
    public Object batch(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody BatchModeration body) {
        return service.moderateBatch(user(jwt),body);
    }
    @GetMapping("/api/v1/admin/items")
    public Object queue(@AuthenticationPrincipal Jwt jwt,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size) {
        return service.moderationQueue(user(jwt),page,size);
    }
    @PutMapping("/api/v1/admin/items/{id}/moderation")
    public Object moderate(@PathVariable long id,@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody Moderation r) {
        return service.moderate(id,user(jwt),r.approve(),r.reason());
    }
}
