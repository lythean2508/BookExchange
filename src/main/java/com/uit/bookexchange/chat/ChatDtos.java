package com.uit.bookexchange.chat;

import java.net.URI;
import jakarta.validation.constraints.*;
import com.uit.bookexchange.api.ApiException;

public class ChatDtos {
    public enum MessageType { TEXT,IMAGE }
    public record Create(@Positive long itemId,@Positive long otherUserId) {}
    public record Message(@NotNull MessageType messageType,@NotBlank @Size(max=5000) String content) {
        public Message {
            content = com.uit.bookexchange.api.InputText.clean(content);
        }
        public String validatedContent() {
            String value=content.trim();
            if(messageType==MessageType.IMAGE)try {
                var uri=URI.create(value);
                if(value.length()>1000 || !"https".equalsIgnoreCase(uri.getScheme()) || uri.getHost()==null
                    || uri.getRawUserInfo()!=null || uri.getRawFragment()!=null)throw new IllegalArgumentException();
            }catch(IllegalArgumentException e){throw ApiException.bad("Ảnh chat cần URL HTTPS hợp lệ, tối đa 1000 ký tự; không chứa tài khoản hay fragment.");}
            return value;
        }
    }
    public record Read(@Positive long throughMessageId) {}
}
