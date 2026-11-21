package com.uit.bookexchange.api;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;
import com.uit.bookexchange.auth.AuthDtos;
import com.uit.bookexchange.chat.ChatDtos;
import com.uit.bookexchange.item.ItemRequest;
import jakarta.validation.Validation;

class InputTextTests {
    @Test void normalizesVietnameseAndKeepsPlainTextAndLineBreaks() {
        assertEquals("Sách\n<script>x</script>\t🙂",InputText.clean("  Sa\u0301ch\n<script>x</script>\t🙂  "));
        assertNull(InputText.clean(null));
    }

    @Test void rejectsDatabaseNullControlCodesAndUnpairedSurrogates() {
        for(String value:new String[]{"a\0b","a\u0008b","a\u007fb","a\ud800b","a\udc00b"})
            assertThrows(ApiException.class,()->InputText.clean(value));
    }

    @Test void unicodeBlankTextIsRejectedAfterNormalization() {
        try(var factory=Validation.buildDefaultValidatorFactory()) {
            var request=new ItemRequest("\u2003", "description",1,null,1,
                ItemRequest.TradeType.GIVEAWAY,java.math.BigDecimal.ZERO,null,90,null);
            assertTrue(factory.getValidator().validate(request).stream().anyMatch(v->v.getPropertyPath().toString().equals("title")));
        }
    }

    @Test void recordBoundariesPreservePasswordsAndNormalizeDisplayFields() {
        String password="  A123456789  ";
        var request=new AuthDtos.Register("an@example.com",password," Ly\u0301 The\u0302\u0301 An "," 24520001 ",1,1L);
        assertEquals(password,request.password());
        assertEquals("Lý Thế An",request.fullName());
        assertEquals("24520001",request.studentCode());
        assertThrows(ApiException.class,()->new ChatDtos.Message(ChatDtos.MessageType.TEXT,"bad\0message"));
    }
}
