package com.uit.bookexchange.maps;

import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.util.*;
import jakarta.annotation.PreDestroy;
import org.springframework.beans.factory.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;
import com.uit.bookexchange.api.*;

/** Proxy có hạn mức và cache giới hạn; không trả API key hoặc lỗi chứa URL upstream. */
@Service
public class GeoapifyClient implements AutoCloseable {
    private record Cached(long expires,Map<String,Object> value) {}
    private record Window(long expires,int count) {}
    private final String key;private final ObjectMapper json;private final URI base;private final Clock clock;
    private final HttpClient http=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).followRedirects(HttpClient.Redirect.NEVER).build();
    private final LinkedHashMap<String,Cached> cache=new LinkedHashMap<>(32,.75f,true);
    private final Map<Long,Window> users=new HashMap<>();
    private long day=-1,lastRequest=-1000;private int dailyCount;
    @Autowired public GeoapifyClient(@Value("${app.maps.geoapify-api-key:}") String key,ObjectMapper json){
        this(key,json,URI.create("https://api.geoapify.com/v1/geocode/"),Clock.systemUTC());
    }
    GeoapifyClient(String key,ObjectMapper json,URI base,Clock clock){this.key=key.strip();this.json=json;this.base=base;this.clock=clock;}
    public boolean enabled(){return !key.isBlank();}
    public Map<String,Object> search(long user,String text,String country,int limit){
        text=InputText.clean(text);country=country==null?"vn":country.toLowerCase(Locale.ROOT);
        if(text==null||text.length()<3||text.length()>200||limit<1||limit>5||!Set.of(Locale.getISOCountries()).contains(country.toUpperCase(Locale.ROOT)))
            throw ApiException.bad("q từ 3–200 ký tự; country là mã quốc gia ISO-2; limit từ 1–5.");
        String query="search?format=json&lang=vi&filter=countrycode:"+country+"&limit="+limit+"&text="+encode(text);
        return lookup(user,query,limit);
    }
    public Map<String,Object> reverse(long user,double latitude,double longitude){
        Coordinates.validate(latitude,longitude);
        return lookup(user,"reverse?format=json&lang=vi&lat="+latitude+"&lon="+longitude,1);
    }
    private static String encode(String value){return URLEncoder.encode(value,StandardCharsets.UTF_8);}
    private synchronized Map<String,Object> lookup(long user,String query,int limit){
        if(!enabled())throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,"Chưa cấu hình GEOAPIFY_API_KEY. Các API lưu tọa độ và điểm hẹn vẫn sử dụng được.");
        long now=clock.millis();Window window=users.get(user);
        if(window==null||window.expires()<=now){
            users.entrySet().removeIf(e->e.getValue().expires()<=now);
            if(users.size()>=10000)throw new ApiException(HttpStatus.TOO_MANY_REQUESTS,"Dịch vụ tra cứu đang bận.");
            window=new Window(now+60000,0);
        }
        if(window.count()>=30)throw new ApiException(HttpStatus.TOO_MANY_REQUESTS,"Tối đa 30 lần tra cứu bản đồ/phút cho mỗi tài khoản.");
        users.put(user,new Window(window.expires(),window.count()+1));
        Cached cached=cache.get(query);if(cached!=null&&cached.expires()>now)return cached.value();
        long currentDay=now/86400000;if(day!=currentDay){day=currentDay;dailyCount=0;}
        if(dailyCount>=1000||now-lastRequest<500)throw new ApiException(HttpStatus.TOO_MANY_REQUESTS,"Đã chạm hạn mức tra cứu; vui lòng thử lại sau.");
        lastRequest=now;dailyCount++;
        try{
            var request=HttpRequest.newBuilder(base.resolve(query+"&apiKey="+encode(key))).timeout(Duration.ofSeconds(5))
                .header("Accept","application/json").GET().build();
            var buffer=new java.io.ByteArrayOutputStream();
            var pending=http.sendAsync(request,HttpResponse.BodyHandlers.ofByteArrayConsumer(chunk -> chunk.ifPresent(bytes -> {
                if(buffer.size()+bytes.length>262144)throw new IllegalStateException("Geocoder response exceeds limit");
                buffer.writeBytes(bytes);
            })));
            HttpResponse<Void> response;
            try{response=pending.get(6,java.util.concurrent.TimeUnit.SECONDS);}
            catch(java.util.concurrent.TimeoutException e){pending.cancel(true);throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,"Dịch vụ bản đồ phản hồi quá chậm.");}
            byte[] bytes=buffer.toByteArray();
            if(response.statusCode()!=200||bytes.length>262144)throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,"Nhà cung cấp bản đồ chưa sẵn sàng. Kiểm tra API key/hạn mức rồi thử lại.");
            var root=json.readTree(bytes);var results=root.path("results");
            if(!results.isArray())throw new IllegalArgumentException("Unexpected geocoder response");
            var places=new ArrayList<Map<String,Object>>();
            for(var node:results){
                if(places.size()>=limit)break;
                if(!node.path("lat").isNumber()||!node.path("lon").isNumber())continue;
                double lat=node.path("lat").asDouble(),lon=node.path("lon").asDouble();Coordinates.validate(lat,lon);
                var place=new LinkedHashMap<String,Object>();
                place.put("placeId",node.path("place_id").asText(""));place.put("address",node.path("formatted").asText(""));
                place.put("latitude",lat);place.put("longitude",lon);place.put("city",node.path("city").asText(""));
                place.put("country",node.path("country").asText(""));place.putAll(Coordinates.links(lat,lon));places.add(Collections.unmodifiableMap(place));
            }
            var value=Map.<String,Object>of("results",List.copyOf(places),"provider","GEOAPIFY",
                "attribution","Powered by Geoapify | © OpenStreetMap contributors","attributionUrl","https://www.openstreetmap.org/copyright","providerUrl","https://www.geoapify.com/");
            cache.put(query,new Cached(now+3600000,value));
            while(cache.size()>256)cache.remove(cache.keySet().iterator().next());
            return value;
        }catch(ApiException e){throw e;}
        catch(InterruptedException e){Thread.currentThread().interrupt();throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,"Tra cứu bản đồ bị gián đoạn.");}
        catch(java.util.concurrent.ExecutionException|RuntimeException e){throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,"Không kết nối được dịch vụ bản đồ. Vui lòng thử lại.");}
    }
    @Override @PreDestroy public void close(){http.close();}
}
