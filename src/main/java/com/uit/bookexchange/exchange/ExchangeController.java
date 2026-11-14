package com.uit.bookexchange.exchange;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import com.uit.bookexchange.exchange.ExchangeDtos.*;

@RestController
public class ExchangeController {
    private final ExchangeService service;
    public ExchangeController(ExchangeService service) {this.service=service;}
    @PostMapping("/api/v1/items/{itemId}/exchange-requests") @ResponseStatus(HttpStatus.CREATED)
    public Object create(@PathVariable long itemId,@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody Create r) {
        return service.create(itemId,Long.parseLong(jwt.getSubject()),r);
    }
    @GetMapping("/api/v1/me/exchange-requests")
    public Object list(@AuthenticationPrincipal Jwt jwt,@RequestParam(defaultValue="ALL") Direction direction,
        @RequestParam(required=false) Status status,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size) {
        return service.list(Long.parseLong(jwt.getSubject()),direction,status,page,size);
    }
    @GetMapping("/api/v1/exchange-requests/{requestId}")
    public Object detail(@PathVariable long requestId,@AuthenticationPrincipal Jwt jwt) {return service.detail(requestId,Long.parseLong(jwt.getSubject()));}
    @PutMapping("/api/v1/exchange-requests/{requestId}/decision")
    public Object decide(@PathVariable long requestId,@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody Decision r) {return service.decide(requestId,Long.parseLong(jwt.getSubject()),r.accept());}
    @PutMapping("/api/v1/exchange-requests/{requestId}/cancellation")
    public Object cancel(@PathVariable long requestId,@AuthenticationPrincipal Jwt jwt) {return service.cancel(requestId,Long.parseLong(jwt.getSubject()));}
    @PutMapping("/api/v1/exchange-requests/{requestId}/completion")
    public Object confirmCompletion(@PathVariable long requestId,@AuthenticationPrincipal Jwt jwt) {
        return service.confirmCompletion(requestId,Long.parseLong(jwt.getSubject()));
    }
}
