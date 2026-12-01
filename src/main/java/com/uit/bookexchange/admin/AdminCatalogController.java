package com.uit.bookexchange.admin;

import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/v1/admin/catalog")
public class AdminCatalogController {
    private final AdminCatalogService service;
    public AdminCatalogController(AdminCatalogService service){this.service=service;}
    @GetMapping("/{resource}") public Object list(@PathVariable String resource,@RequestParam(required=false) Long universityId,
        @RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size){return service.list(resource,universityId,page,size);}
    @GetMapping("/{resource}/{id}") public Object detail(@PathVariable String resource,@PathVariable long id){return service.detail(resource,id);}
    @PostMapping("/{resource}") @ResponseStatus(HttpStatus.CREATED)
    public Object create(@PathVariable String resource,@AuthenticationPrincipal Jwt jwt,@RequestBody Map<String,Object> body){return service.save(resource,null,Long.parseLong(jwt.getSubject()),body);}
    @PutMapping("/{resource}/{id}") public Object update(@PathVariable String resource,@PathVariable long id,@AuthenticationPrincipal Jwt jwt,@RequestBody Map<String,Object> body){return service.save(resource,id,Long.parseLong(jwt.getSubject()),body);}
    @DeleteMapping("/{resource}/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String resource,@PathVariable long id,@AuthenticationPrincipal Jwt jwt){service.delete(resource,id,Long.parseLong(jwt.getSubject()));}
}
