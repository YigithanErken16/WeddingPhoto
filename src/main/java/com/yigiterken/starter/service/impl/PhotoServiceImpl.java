package com.yigiterken.starter.service.impl;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.yigiterken.starter.model.Photo;
import com.yigiterken.starter.repository.PhotoRepository;
import com.yigiterken.starter.service.IPhotoService;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.List;
import java.util.Map;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

@Service
public class PhotoServiceImpl implements IPhotoService {


    // Cloudinary injection
    private final Cloudinary cloudinary;
    private final PhotoRepository photoRepository;

    public PhotoServiceImpl(Cloudinary cloudinary, PhotoRepository photoRepository) {
        this.cloudinary = cloudinary;
        this.photoRepository = photoRepository;
    }

    @Override
    public String uploadPhoto(MultipartFile file,String uploaderName) throws IOException {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Lütfen bir fotoğraf seçin!");
        }
        // 1. Cloudinary'ye Yükle
        Map uploadResult = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.emptyMap());
        String url = uploadResult.get("secure_url").toString();
        String publicId = uploadResult.get("public_id").toString();

        // 2. Veritabanına Kaydet
        Photo photo = new Photo();
        photo.setImageUrl(url);
        photo.setPublicId(publicId);
        photo.setUploaderName(uploaderName);
        photoRepository.save(photo);

        return url;
    }

    @Override
    public List<Photo> getAllPhotos() {
        return photoRepository.findAll();
    }

    @Override
    public void deletePhoto(Long id) throws IOException {
        Photo photo = photoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Fotoğraf bulunamadı!"));

        // Cloudinary'den de sil (eski fotoğraflarda publicId olmayabilir, o yüzden kontrol ediyoruz)
        if (photo.getPublicId() != null && !photo.getPublicId().isEmpty()) {
            try {
                cloudinary.uploader().destroy(photo.getPublicId(), ObjectUtils.emptyMap());
            } catch (Exception e) {
                System.err.println("Cloudinary'den silinemedi (ID: " + id + ") - Hata: " + e.getMessage());
            }
        }

        photoRepository.delete(photo);
    }

    @Override
    public void likePhoto(Long id) {
        Photo photo = photoRepository.findById(id).orElseThrow();
        photo.increaseLikeCount();
        photoRepository.save(photo);
    }

    @Override
    public void unLikePhoto(Long id) {
        Photo photo = photoRepository.findById(id).orElseThrow();
        photo.decreaseLikeCount();
        photoRepository.save(photo);
    }

    @Override
    public void downloadAllPhotosAsZip(OutputStream outputStream) {
        List<Photo> allPhotos = getAllPhotos();

        try (ZipOutputStream zos = new ZipOutputStream(outputStream)) {
            for (Photo photo : allPhotos) {
                try {
                    // Cloudinary'den fotoğrafı çek
                    URL url = new URL(photo.getImageUrl());
                    HttpURLConnection connection = (HttpURLConnection) url.openConnection();
                    connection.setRequestMethod("GET");
                    InputStream is = connection.getInputStream();

                    // Klasör ve dosya ismini hazırla
                    String folderName = photo.getUploaderName() != null ? photo.getUploaderName() : "Bilinmeyen";
                    folderName = folderName.replaceAll("[\\\\/:*?\"<>|]", "_");
                    String fileName = folderName + "/fotograf_" + photo.getId() + ".jpg";

                    // ZIP içine ekle
                    ZipEntry zipEntry = new ZipEntry(fileName);
                    zos.putNextEntry(zipEntry);

                    byte[] bytes = new byte[1024];
                    int length;
                    while ((length = is.read(bytes)) >= 0) {
                        zos.write(bytes, 0, length);
                    }

                    zos.closeEntry();
                    is.close();
                } catch (Exception e) {
                    System.err.println("Bu fotoğraf ZIP'e eklenemedi (ID: " + photo.getId() + ") - Hata: " + e.getMessage());
                }
            }
        } catch (Exception e) {
            System.err.println("ZIP oluşturma genel hatası: " + e.getMessage());
        }
    }

}