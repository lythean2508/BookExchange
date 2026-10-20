package com.uit.bookexchange.realtime;

import java.util.Arrays;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.web.socket.config.annotation.*;
import org.springframework.web.socket.server.standard.ServletServerContainerFactoryBean;

@Configuration @EnableWebSocket @EnableScheduling
public class WebSocketConfiguration implements WebSocketConfigurer {
    private final RealtimeHub hub;private final String[] origins;
    public WebSocketConfiguration(RealtimeHub hub,@Value("${app.cors.origins}") String origins) {
        this.hub=hub;this.origins=Arrays.stream(origins.split(",")).map(String::trim).filter(s->!s.isBlank()).toArray(String[]::new);
    }
    @Override public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(hub,"/ws/chat").setAllowedOrigins(origins);
    }
    @Bean ServletServerContainerFactoryBean webSocketContainer() {
        var container=new ServletServerContainerFactoryBean();container.setMaxTextMessageBufferSize(8192);
        container.setMaxBinaryMessageBufferSize(1024);container.setMaxSessionIdleTimeout(120000L);return container;
    }
}
