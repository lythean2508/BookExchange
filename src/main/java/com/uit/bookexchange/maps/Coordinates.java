package com.uit.bookexchange.maps;

import java.util.Map;
import com.uit.bookexchange.api.ApiException;

/** Tọa độ WGS84. Khoảng cách Haversine là đường chim bay, không phải tuyến đường. */
public final class Coordinates {
    private Coordinates() {}
    public static void validate(Double latitude,Double longitude){
        if(latitude==null||longitude==null||!Double.isFinite(latitude)||!Double.isFinite(longitude)
            ||latitude < -90||latitude > 90||longitude < -180||longitude > 180)
            throw ApiException.bad("Vĩ độ phải từ -90 đến 90; kinh độ từ -180 đến 180 và đều là số hữu hạn.");
    }
    public static Map<String,String> links(double latitude,double longitude){
        validate(latitude,longitude);String point=latitude+","+longitude;
        return Map.of("mapUrl","https://www.openstreetmap.org/?mlat="+latitude+"&mlon="+longitude+"#map=17/"+latitude+"/"+longitude,
            "directionsUrl","https://www.google.com/maps/dir/?api=1&destination="+point);
    }
    public static long distance(double fromLat,double fromLon,double toLat,double toLon){
        validate(fromLat,fromLon);validate(toLat,toLon);
        double lat=Math.toRadians(toLat-fromLat),lon=Math.toRadians(toLon-fromLon);
        double a=Math.pow(Math.sin(lat/2),2)+Math.cos(Math.toRadians(fromLat))*Math.cos(Math.toRadians(toLat))*Math.pow(Math.sin(lon/2),2);
        return Math.round(6371008.8*2*Math.atan2(Math.sqrt(Math.min(1,a)),Math.sqrt(Math.max(0,1-a))));
    }
}
