package com.uit.bookexchange.maps;

import java.time.OffsetDateTime;
import java.util.Map;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
public class MapController {
    private final GeoapifyClient geocoder;private final MapService service;
    public MapController(GeoapifyClient geocoder,MapService service){this.geocoder=geocoder;this.service=service;}
    public record Point(@NotNull Double latitude,@NotNull Double longitude) {}
    public record Distance(@NotNull @Valid Point from,@NotNull @Valid Point to) {}
    public record Meeting(@NotBlank @Size(max=255) String address,@NotNull Double latitude,@NotNull Double longitude,
        @NotNull @Future OffsetDateTime meetingTime,@NotNull @Min(0) Integer expectedVersion) {}
    @GetMapping("/api/v1/maps/config") public Object config(){return Map.of("geocodingEnabled",geocoder.enabled(),"provider","GEOAPIFY","coordinateSystem","WGS84","requiresUserLocationPermission",true);}
    @GetMapping("/api/v1/maps/search") public ResponseEntity<?> search(@AuthenticationPrincipal Jwt jwt,@RequestParam String q,
        @RequestParam(defaultValue="vn") String country,@RequestParam(defaultValue="5") int limit){return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(geocoder.search(Long.parseLong(jwt.getSubject()),q,country,limit));}
    @GetMapping("/api/v1/maps/reverse") public ResponseEntity<?> reverse(@AuthenticationPrincipal Jwt jwt,@RequestParam double latitude,@RequestParam double longitude){return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(geocoder.reverse(Long.parseLong(jwt.getSubject()),latitude,longitude));}
    @PostMapping("/api/v1/maps/distance") public Object distance(@Valid @RequestBody Distance body){return Map.of("distanceMeters",Coordinates.distance(body.from().latitude(),body.from().longitude(),body.to().latitude(),body.to().longitude()),"distanceType","STRAIGHT_LINE");}
    @GetMapping("/api/v1/maps/campuses") public Object campuses(@RequestParam(required=false) Long universityId){return service.campuses(universityId);}
    @PutMapping("/api/v1/admin/catalog/campuses/{id}/location") public Object campus(@AuthenticationPrincipal Jwt jwt,@PathVariable long id,@Valid @RequestBody Point body){return service.campus(id,Long.parseLong(jwt.getSubject()),body);}
    @GetMapping("/api/v1/exchange-requests/{id}/meeting") public Object meeting(@AuthenticationPrincipal Jwt jwt,@PathVariable long id){return service.meeting(id,Long.parseLong(jwt.getSubject()));}
    @PutMapping("/api/v1/exchange-requests/{id}/meeting") public Object update(@AuthenticationPrincipal Jwt jwt,@PathVariable long id,@Valid @RequestBody Meeting body){return service.update(id,Long.parseLong(jwt.getSubject()),body);}
}
