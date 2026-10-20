package com.uit.bookexchange.realtime;

import java.io.IOException;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.*;
import org.springframework.web.socket.*;
import org.springframework.web.socket.handler.*;
import tools.jackson.databind.ObjectMapper;

/** Private push channel. All persisted writes go through authenticated REST APIs. */
@Component
public class RealtimeHub extends TextWebSocketHandler {
    private static final int MAX_CONNECTIONS=256,MAX_PER_USER=5;
    private final JwtDecoder decoder;private final ObjectMapper json;
    private final Map<String,Connection> sessions=new ConcurrentHashMap<>();
    private static final class Connection {
        final WebSocketSession socket;final Instant opened=Instant.now();
        volatile String token;volatile long user;volatile Instant expires;
        long window=System.currentTimeMillis();int frames;
        Connection(WebSocketSession socket) {this.socket=new ConcurrentWebSocketSessionDecorator(socket,5000,65536);}
    }
    public RealtimeHub(JwtDecoder decoder,ObjectMapper json) {this.decoder=decoder;this.json=json;}
    @Override public synchronized void afterConnectionEstablished(WebSocketSession socket) throws Exception {
        if(sessions.size()>=MAX_CONNECTIONS){socket.close(CloseStatus.SERVICE_OVERLOAD);return;}
        socket.setTextMessageSizeLimit(8192);socket.setBinaryMessageSizeLimit(1024);
        sessions.put(socket.getId(),new Connection(socket));
    }
    @Override protected void handleTextMessage(WebSocketSession socket,TextMessage message) {
        var connection=sessions.get(socket.getId());if(connection==null)return;
        try {
            long now=System.currentTimeMillis();
            if(now-connection.window>=60000){connection.window=now;connection.frames=0;}
            if(++connection.frames>60 || message.getPayloadLength()>8192)throw new IllegalArgumentException();
            var frame=json.readTree(message.getPayload());
            if(!frame.isObject())throw new IllegalArgumentException();
            String type=frame.path("type").asText("");
            if(connection.token==null) {
                if(!"AUTH".equals(type) || !frame.path("accessToken").isString())throw new IllegalArgumentException();
                String token=frame.path("accessToken").asText();Jwt jwt=decoder.decode(token);
                long user=Long.parseLong(jwt.getSubject());
                if(jwt.getExpiresAt()==null)throw new IllegalArgumentException();
                synchronized(this) {
                    if(sessions.values().stream().filter(c->c.user==user && c.token!=null).count()>=MAX_PER_USER)throw new IllegalArgumentException();
                    connection.user=user;connection.expires=jwt.getExpiresAt();connection.token=token;
                }
                send(connection,Map.of("type","AUTHENTICATED","data",Map.of("userId",user)));
            } else if("PING".equals(type)) {
                decoder.decode(connection.token);send(connection,Map.of("type","PONG"));
            } else throw new IllegalArgumentException();
        } catch(RuntimeException | IOException e) { close(socket.getId(),CloseStatus.POLICY_VIOLATION); }
    }
    @Override protected void handleBinaryMessage(WebSocketSession socket,BinaryMessage message) {close(socket.getId(),CloseStatus.NOT_ACCEPTABLE);}
    @Override public void handleTransportError(WebSocketSession socket,Throwable exception) {close(socket.getId(),CloseStatus.SERVER_ERROR);}
    @Override public void afterConnectionClosed(WebSocketSession socket,CloseStatus status) {sessions.remove(socket.getId());}
    private void send(Connection connection,Object data) throws IOException {
        connection.socket.sendMessage(new TextMessage(json.writeValueAsString(data)));
    }
    private void close(String key,CloseStatus status) {
        var connection=sessions.remove(key);
        if(connection!=null)try{connection.socket.close(status);}catch(IOException ignored){}
    }
    @Scheduled(fixedDelay=5000)
    public void expire() {
        var now=Instant.now();sessions.forEach((key,c)-> {
            if((c.token==null && c.opened.plusSeconds(10).isBefore(now))
                || (c.expires!=null && !c.expires.isAfter(now)))close(key,CloseStatus.POLICY_VIOLATION);
        });
    }
    public void afterCommit(Set<Long> users,String type,Object data) {
        if(!TransactionSynchronizationManager.isSynchronizationActive())throw new IllegalStateException("Realtime events require a transaction.");
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCommit() {publish(users,type,data);}
        });
    }
    private void publish(Set<Long> users,String type,Object data) {
        sessions.forEach((key,c)-> {
            if(c.token!=null && users.contains(c.user))try {
                // Recheck expiration, current account state and password version before disclosing data.
                decoder.decode(c.token);send(c,Map.of("type",type,"data",data));
            } catch(RuntimeException | IOException e) {close(key,CloseStatus.POLICY_VIOLATION);}
        });
    }
}
