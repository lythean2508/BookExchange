package com.uit.bookexchange.config;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.atLeast;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import java.sql.Connection;
import java.sql.SQLTransientConnectionException;
import javax.sql.DataSource;
import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.bind.Bindable;
import org.springframework.boot.context.properties.bind.Binder;
import org.springframework.boot.context.properties.source.MapConfigurationPropertySource;
import org.springframework.core.io.support.ResourcePropertySource;

class RenderDatabaseStartupTests {
    @Test
    void startsAfterThePoolerDropsTheFirstConnection() throws Exception {
        var renderProperties = new ResourcePropertySource("classpath:application-render.properties");
        var config = new HikariConfig();
        new Binder(new MapConfigurationPropertySource(renderProperties.getSource()))
                .bind("spring.datasource.hikari", Bindable.ofInstance(config));
        assertEquals("20", config.getDataSourceProperties().getProperty("loginTimeout"));

        var connection = mock(Connection.class);
        when(connection.isValid(anyInt())).thenReturn(true);
        when(connection.getAutoCommit()).thenReturn(true);

        var pooler = mock(DataSource.class);
        when(pooler.getConnection())
                .thenThrow(new SQLTransientConnectionException("Connection closed during authentication", "08006"))
                .thenReturn(connection);
        config.setDataSource(pooler);

        try (var pool = new HikariDataSource(config);
                var pooledConnection = pool.getConnection()) {
            assertSame(connection, pooledConnection.unwrap(Connection.class));
            verify(pooler, atLeast(2)).getConnection();
        }
    }
}
