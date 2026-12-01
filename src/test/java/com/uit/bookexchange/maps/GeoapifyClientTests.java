package com.uit.bookexchange.maps;

import java.net.*;
import java.time.Clock;
import java.util.concurrent.atomic.AtomicInteger;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import tools.jackson.databind.ObjectMapper;
import static org.junit.jupiter.api.Assertions.*;
import com.uit.bookexchange.api.ApiException;

class GeoapifyClientTests {
    private static final String KEY="unit-test-secret-key";
    private static final String BODY="""
        {"results":[{"lat":10.87,"lon":106.8,"formatted":"Cơ sở thử nghiệm","place_id":"test-place","country":"Vietnam"}]}
        """;
    private static HttpServer server(int status,String body,AtomicInteger calls)throws Exception{
        var server=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
        server.createContext("/",exchange->{
            calls.incrementAndGet();byte[] bytes=body.getBytes(java.nio.charset.StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type","application/json");exchange.sendResponseHeaders(status,bytes.length);
            try(var out=exchange.getResponseBody()){out.write(bytes);}
        });server.start();return server;
    }
    @Test void disabledProviderAndInvalidQueriesNeverMakeAnExternalRequest(){
        try(var client=new GeoapifyClient("",new ObjectMapper())){
            assertFalse(client.enabled());
            assertEquals(HttpStatus.SERVICE_UNAVAILABLE,assertThrows(ApiException.class,()->client.search(1,"UIT campus","vn",5)).status);
            assertEquals(HttpStatus.BAD_REQUEST,assertThrows(ApiException.class,()->client.search(1,"ab","vn",5)).status);
            assertThrows(ApiException.class,()->client.reverse(1,Double.NaN,106));
        }
    }
    @Test void normalizesCachesAndNeverReturnsApiKey()throws Exception{
        var count=new AtomicInteger();var server=server(200,BODY,count);
        try(var client=new GeoapifyClient(KEY,new ObjectMapper(),URI.create("http://127.0.0.1:"+server.getAddress().getPort()+"/"),Clock.systemUTC())){
            var result=client.search(1,"UIT campus","vn",5);
            assertEquals(result,client.search(2,"UIT campus","vn",5));assertEquals(1,count.get());
            assertFalse(result.toString().contains(KEY));assertTrue(result.toString().contains("10.87"));
            assertTrue(result.containsKey("attribution"));
        }finally{server.stop(0);}
    }
    @Test void userQuotaAppliesEvenWhenRequestsHitCache()throws Exception{
        var count=new AtomicInteger();var server=server(200,BODY,count);
        try(var client=new GeoapifyClient(KEY,new ObjectMapper(),URI.create("http://127.0.0.1:"+server.getAddress().getPort()+"/"),Clock.systemUTC())){
            for(int i=0;i<30;i++)client.search(1,"UIT campus","vn",1);
            assertEquals(HttpStatus.TOO_MANY_REQUESTS,assertThrows(ApiException.class,()->client.search(1,"UIT campus","vn",1)).status);
            assertEquals(1,count.get());
        }finally{server.stop(0);}
    }
    @Test void providerErrorsAndOversizedBodyDoNotExposeSecrets()throws Exception{
        for(String body:new String[]{"invalid credentials "+KEY,"x".repeat(300000)}){
            var count=new AtomicInteger();var server=server(body.startsWith("invalid")?403:200,body,count);
            try(var client=new GeoapifyClient(KEY,new ObjectMapper(),URI.create("http://127.0.0.1:"+server.getAddress().getPort()+"/"),Clock.systemUTC())){
                var error=assertThrows(ApiException.class,()->client.search(1,"UIT campus","vn",1));
                assertEquals(HttpStatus.SERVICE_UNAVAILABLE,error.status);assertFalse(error.getMessage().contains(KEY));
            }finally{server.stop(0);}
        }
    }
}
