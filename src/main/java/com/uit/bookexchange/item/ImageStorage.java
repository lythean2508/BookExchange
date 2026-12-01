package com.uit.bookexchange.item;

import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.*;
import java.nio.file.*;
import java.util.*;
import javax.imageio.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import com.uit.bookexchange.api.ApiException;

/** Lưu bản JPEG đã giải mã/nén lại; không sử dụng tên file do client cung cấp. */
@Service
public class ImageStorage {
    private final Path root;
    public ImageStorage(@Value("${app.storage.directory:./uploads}") String directory) {
        root=Path.of(directory).toAbsolutePath().normalize();
    }
    public byte[] compress(MultipartFile file) {
        return compress(file,1600);
    }
    public byte[] compressAvatar(MultipartFile file) {
        return compress(file,512);
    }
    private byte[] compress(MultipartFile file, int maximumSide) {
        if (file.isEmpty() || file.getSize()>5*1024*1024)
            throw ApiException.bad("Mỗi ảnh phải có dung lượng từ 1 byte đến 5 MB.");
        try (var input=ImageIO.createImageInputStream(new ByteArrayInputStream(file.getBytes()))) {
            var readers=ImageIO.getImageReaders(input);
            if (!readers.hasNext()) throw ApiException.bad("Tệp không phải ảnh JPEG/PNG hợp lệ.");
            var reader=readers.next();
            try {
                String format=reader.getFormatName().toLowerCase(Locale.ROOT);
                if (!Set.of("jpeg","jpg","png").contains(format)) throw ApiException.bad("Chỉ hỗ trợ JPEG và PNG.");
                reader.setInput(input,true,true);
                int width=reader.getWidth(0), height=reader.getHeight(0);
                if (width<=0 || height<=0 || (long)width*height>20_000_000)
                    throw ApiException.bad("Ảnh vượt giới hạn 20 megapixel.");
                BufferedImage source=reader.read(0);
                double scale=Math.min(1.0,(double)maximumSide/Math.max(width,height));
                var target=new BufferedImage(Math.max(1,(int)(width*scale)),Math.max(1,(int)(height*scale)),BufferedImage.TYPE_INT_RGB);
                var g=target.createGraphics();
                try {
                    g.setColor(Color.WHITE); g.fillRect(0,0,target.getWidth(),target.getHeight());
                    g.setRenderingHint(RenderingHints.KEY_INTERPOLATION,RenderingHints.VALUE_INTERPOLATION_BICUBIC);
                    g.drawImage(source,0,0,target.getWidth(),target.getHeight(),null);
                } finally { g.dispose(); }
                var buffer=new ByteArrayOutputStream();
                var writer=ImageIO.getImageWritersByFormatName("jpeg").next();
                try (var output=ImageIO.createImageOutputStream(buffer)) {
                    writer.setOutput(output);
                    var params=writer.getDefaultWriteParam();
                    params.setCompressionMode(ImageWriteParam.MODE_EXPLICIT); params.setCompressionQuality(0.82f);
                    writer.write(null,new IIOImage(target,null,null),params);
                } finally { writer.dispose(); }
                return buffer.toByteArray();
            } finally { reader.dispose(); }
        } catch (IOException e) { throw ApiException.bad("Không đọc được ảnh."); }
    }
    public String save(byte[] content) {
        String name=UUID.randomUUID()+".jpg";
        try {
            Files.createDirectories(root);
            Path temporary=Files.createTempFile(root,"upload-",".tmp");
            try { Files.write(temporary,content); Files.move(temporary,resolve(name)); }
            finally { Files.deleteIfExists(temporary); }
            return name;
        } catch (IOException e) {
            org.slf4j.LoggerFactory.getLogger(getClass()).error("Storage write failed",e);
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,"Không thể lưu ảnh vào storage.");
        }
    }
    public Path resolve(String name) {
        if (name == null || !name.matches("[a-f0-9-]{36}\\.jpg")) throw ApiException.bad("Tên ảnh không hợp lệ.");
        return root.resolve(name);
    }
    public void delete(String name) {
        try { Files.deleteIfExists(resolve(name)); }
        catch (IOException e) { org.slf4j.LoggerFactory.getLogger(getClass()).warn("Không xóa được ảnh storage: {}",name); }
    }
}
