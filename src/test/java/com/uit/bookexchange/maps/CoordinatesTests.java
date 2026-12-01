package com.uit.bookexchange.maps;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import com.uit.bookexchange.api.ApiException;

class CoordinatesTests {
    @Test void rejectsMissingNonFiniteAndOutOfRangeCoordinates(){
        for(Double latitude:new Double[]{null,Double.NaN,Double.POSITIVE_INFINITY,-90.1,90.1})
            assertThrows(ApiException.class,()->Coordinates.validate(latitude,106.8));
        for(Double longitude:new Double[]{null,Double.NaN,Double.NEGATIVE_INFINITY,-180.1,180.1})
            assertThrows(ApiException.class,()->Coordinates.validate(10.8,longitude));
        assertDoesNotThrow(()->Coordinates.validate(-90.,180.));
    }
    @Test void computesDistancesAcrossAntimeridianAndAntipodes(){
        assertEquals(0,Coordinates.distance(10,106,10,106));
        assertTrue(Math.abs(Coordinates.distance(0,0,0,1)-111195)<2);
        assertTrue(Coordinates.distance(0,179.9,0,-179.9)<23000);
        assertTrue(Coordinates.distance(0,0,0,180)>20000000);
    }
    @Test void mapLinksUseFixedTrustedHosts(){
        var links=Coordinates.links(10.87,106.8);
        assertTrue(links.get("mapUrl").startsWith("https://www.openstreetmap.org/"));
        assertTrue(links.get("directionsUrl").contains("destination=10.87,106.8"));
        assertThrows(ApiException.class,()->Coordinates.links(Double.NaN,0));
    }
}
