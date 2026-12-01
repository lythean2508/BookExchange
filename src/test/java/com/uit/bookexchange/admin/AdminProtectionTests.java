package com.uit.bookexchange.admin;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import com.uit.bookexchange.api.ApiException;
import com.uit.bookexchange.auth.TokenService;
import com.uit.bookexchange.user.UserStore.User;

class AdminProtectionTests {
    @Test void cannotRemoveOwnAdminOrLastActiveAdmin(){
        assertThrows(ApiException.class,()->AdminUserService.protect(1,1,true,"ADMIN","ACTIVE",2));
        assertThrows(ApiException.class,()->AdminUserService.protect(1,2,true,"ADMIN","ACTIVE",1));
        assertDoesNotThrow(()->AdminUserService.protect(1,2,true,"ADMIN","ACTIVE",2));
        assertDoesNotThrow(()->AdminUserService.protect(1,2,true,"MEMBER","ACTIVE",1));
    }
    @Test void lockVersionInvalidatesOldTokenEvenAfterUnlock(){
        String secret="x".repeat(48);
        var before=new User(1,"member@test.test","password-hash","MEMBER","ACTIVE",0);
        var locked=new User(1,"member@test.test","password-hash","MEMBER","LOCKED",1);
        var unlocked=new User(1,"member@test.test","password-hash","MEMBER","ACTIVE",1);
        assertNotEquals(TokenService.accountVersion(secret,before),TokenService.accountVersion(secret,locked));
        assertNotEquals(TokenService.accountVersion(secret,before),TokenService.accountVersion(secret,unlocked));
        assertEquals(TokenService.accountVersion(secret,locked),TokenService.accountVersion(secret,unlocked));
    }
}
