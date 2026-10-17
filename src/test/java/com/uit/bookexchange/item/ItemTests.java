package com.uit.bookexchange.item;

import static org.junit.jupiter.api.Assertions.*;
import java.awt.image.BufferedImage;
import java.io.*;
import java.math.BigDecimal;
import java.nio.file.*;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;
import com.uit.bookexchange.api.ApiException;

class ItemTests {
    @TempDir Path directory;
    private ItemRequest request(ItemRequest.TradeType type,BigDecimal price) {
        return new ItemRequest("Book","Description",1,null,1,type,price,null,90,null);
    }
    @Test void tradePriceMatrix() {
        assertDoesNotThrow(()->request(ItemRequest.TradeType.GIVEAWAY,BigDecimal.ZERO).validatePrice());
        assertDoesNotThrow(()->request(ItemRequest.TradeType.EXCHANGE,null).validatePrice());
        assertDoesNotThrow(()->request(ItemRequest.TradeType.SALE,BigDecimal.ONE).validatePrice());
        assertThrows(ApiException.class,()->request(ItemRequest.TradeType.GIVEAWAY,null).validatePrice());
        assertThrows(ApiException.class,()->request(ItemRequest.TradeType.EXCHANGE,BigDecimal.ZERO).validatePrice());
        assertThrows(ApiException.class,()->request(ItemRequest.TradeType.SALE,BigDecimal.ZERO).validatePrice());
    }
    @Test void rejectsFakeImageDespiteMimeType() {
        var storage=new ImageStorage(directory.toString());
        assertThrows(ApiException.class,()->storage.compress(new MockMultipartFile("files","photo.jpg","image/jpeg","<script>bad</script>".getBytes())));
        assertThrows(ApiException.class,()->storage.compress(new MockMultipartFile("files",new byte[0])));
    }
    @Test void oversizedFileRejected() {
        assertThrows(ApiException.class,()->new ImageStorage(directory.toString()).compress(new MockMultipartFile("files",new byte[5*1024*1024+1])));
    }
    @Test void convertsPngToBoundedJpegAndUsesGeneratedName() throws Exception {
        var buffer=new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(2000,1000,BufferedImage.TYPE_INT_ARGB),"png",buffer);
        var storage=new ImageStorage(directory.toString());
        var encoded=storage.compress(new MockMultipartFile("files","../../evil.png","image/png",buffer.toByteArray()));
        var image=ImageIO.read(new ByteArrayInputStream(encoded));
        assertEquals(1600,image.getWidth());assertEquals(800,image.getHeight());
        assertEquals(0xff,encoded[0]&255);assertEquals(0xd8,encoded[1]&255);
        String name=storage.save(encoded);assertTrue(Files.exists(storage.resolve(name)));
        storage.delete(name);assertFalse(Files.exists(storage.resolve(name)));
    }
    @Test void pathTraversalRejected() {
        assertThrows(ApiException.class,()->new ImageStorage(directory.toString()).resolve("../../.env"));
    }
}
