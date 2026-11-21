package com.uit.bookexchange.realtime;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import java.time.Instant;
import java.util.*;
import org.junit.jupiter.api.*;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.transaction.support.*;
import org.springframework.web.socket.*;
import tools.jackson.databind.json.JsonMapper;
import com.uit.bookexchange.api.ApiException;
import com.uit.bookexchange.chat.ChatDtos;

class RealtimeTests {
    final JwtDecoder decoder=mock(JwtDecoder.class);
    final RealtimeHub hub=new RealtimeHub(decoder,JsonMapper.builder().build());
    WebSocketSession socket(String key) throws Exception {
        var socket=mock(WebSocketSession.class);when(socket.getId()).thenReturn(key);when(socket.isOpen()).thenReturn(true);
        hub.afterConnectionEstablished(socket);return socket;
    }
    WebSocketSession authenticated(long user) throws Exception {
        String token="test-token-"+user;
        when(decoder.decode(token)).thenReturn(Jwt.withTokenValue(token).header("alg","HS256").subject(Long.toString(user))
            .issuedAt(Instant.now()).expiresAt(Instant.now().plusSeconds(60)).build());
        var socket=socket("socket-"+user);
        hub.handleMessage(socket,new TextMessage("{\"type\":\"AUTH\",\"accessToken\":\""+token+"\"}"));
        clearInvocations(socket);return socket;
    }
    @AfterEach void cleanup() {if(TransactionSynchronizationManager.isSynchronizationActive())TransactionSynchronizationManager.clearSynchronization();}
    @Test void firstFrameRequiresAuthentication() throws Exception {
        var socket=socket("unauthorized");hub.handleMessage(socket,new TextMessage("{\"type\":\"PING\"}"));
        verify(socket).close(CloseStatus.POLICY_VIOLATION);
        verify(socket,never()).sendMessage(any());
    }
    @Test void invalidJwtClosesSocket() throws Exception {
        when(decoder.decode("bad")).thenThrow(new JwtException("invalid"));var socket=socket("bad-jwt");
        hub.handleMessage(socket,new TextMessage("{\"type\":\"AUTH\",\"accessToken\":\"bad\"}"));
        verify(socket).close(CloseStatus.POLICY_VIOLATION);
    }
    @Test void onlyNamedParticipantsReceiveCommittedEvents() throws Exception {
        var member=authenticated(1);var outsider=authenticated(3);
        TransactionSynchronizationManager.initSynchronization();
        hub.afterCommit(Set.of(1L,2L),"MESSAGE_CREATED",Map.of("messageId",1));
        verify(member,never()).sendMessage(any());
        TransactionSynchronizationManager.getSynchronizations().forEach(TransactionSynchronization::afterCommit);
        verify(member).sendMessage(argThat(m->m.getPayload().toString().contains("MESSAGE_CREATED")));
        verify(outsider,never()).sendMessage(any());
    }
    @Test void rollbackDoesNotEmitMessage() throws Exception {
        var member=authenticated(1);TransactionSynchronizationManager.initSynchronization();
        hub.afterCommit(Set.of(1L),"MESSAGE_CREATED",Map.of("messageId",1));
        TransactionSynchronizationManager.getSynchronizations().forEach(s->s.afterCompletion(TransactionSynchronization.STATUS_ROLLED_BACK));
        verify(member,never()).sendMessage(any());
    }
    @Test void revokedJwtCannotReceivePrivateData() throws Exception {
        var member=authenticated(1);when(decoder.decode("test-token-1")).thenThrow(new JwtException("revoked"));
        TransactionSynchronizationManager.initSynchronization();hub.afterCommit(Set.of(1L),"MESSAGE_CREATED",Map.of("messageId",1));
        TransactionSynchronizationManager.getSynchronizations().forEach(TransactionSynchronization::afterCommit);
        verify(member,never()).sendMessage(any());verify(member).close(CloseStatus.POLICY_VIOLATION);
    }
    @Test void imageMessagesRequirePlainHttpsUrls() {
        assertEquals("hello",new ChatDtos.Message(ChatDtos.MessageType.TEXT," hello ").validatedContent());
        assertDoesNotThrow(()->new ChatDtos.Message(ChatDtos.MessageType.IMAGE,"https://example.com/photo.jpg").validatedContent());
        for(String url:List.of("javascript:alert(1)","http://example.com/a","data:image/png,abc","https://name:password@example.com/a","https://example.com/a#fragment"))
            assertThrows(ApiException.class,()->new ChatDtos.Message(ChatDtos.MessageType.IMAGE,url).validatedContent());
    }
    @Test void revokingJwtBeforePublishingClosesOnlyTheRevokedParticipant() throws Exception {
        var sender=authenticated(1);var recipient=authenticated(2);var outsider=authenticated(3);
        when(decoder.decode("test-token-2")).thenThrow(new JwtException("locked or changed password"));
        TransactionSynchronizationManager.initSynchronization();
        hub.afterCommit(Set.of(1L,2L),"MESSAGE_CREATED",Map.of("content","private"));
        TransactionSynchronizationManager.getSynchronizations().forEach(TransactionSynchronization::afterCommit);
        verify(sender).sendMessage(any());
        verify(recipient,never()).sendMessage(any());
        verify(recipient).close(CloseStatus.POLICY_VIOLATION);
        verify(outsider,never()).sendMessage(any());
    }

    @Test void binaryFramesAndRepeatedAuthenticationCloseTheConnection() throws Exception {
        var binary=socket("binary");hub.handleMessage(binary,new BinaryMessage(new byte[]{1}));
        verify(binary).close(CloseStatus.NOT_ACCEPTABLE);
        var member=authenticated(1);
        hub.handleMessage(member,new TextMessage("{\"type\":\"AUTH\",\"accessToken\":\"test-token-1\"}"));
        verify(member).close(CloseStatus.POLICY_VIOLATION);
        verify(member,never()).sendMessage(any());
    }
}
