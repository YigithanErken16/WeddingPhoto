package com.yigiterken.starter.service.impl;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.yigiterken.starter.exception.PhotoNotFoundException;
import com.yigiterken.starter.model.Photo;
import com.yigiterken.starter.repository.PhotoRepository;
import com.yigiterken.starter.service.IPhotoService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URI;
import java.net.URLConnection;
import java.util.List;
import java.util.Map;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

@Service
public class PhotoServiceImpl implements IPhotoService {

    private static final Logger log = LoggerFactory.getLogger(PhotoServiceImpl.class);
    private static final int MAX_NAME_LENGTH = 60;
    private static final int TIMEOUT_MS = 10_000;

    private final Cloudinary cloudinary;
    private final PhotoRepository photoRepository;

    public PhotoServiceImpl(Cloudinary cloudinary, PhotoRepository photoRepository) {
        this.cloudinary = cloudinary;
        this.photoRepository = photoRepository;
    }

    @Override
    public String uploadPhoto(MultipartFile file, String uploaderName) throws IOException {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Lütfen bir fotoğraf seçin!");
        }
        if (file.getContentType() == null || !file.getContentType().startsWith("image/")) {
            throw new IllegalArgumentException("Sadece fotoğraf yükleyebilirsiniz!");
        }
        String name = uploaderName.trim();
        if (name.isEmpty() || name.length() > MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("İsim 1-" + MAX_NAME_LENGTH + " karakter olmalı!");
        }

        // 1. Cloudinary'ye yükle (resource_type "image": resim olmayan dosyayı Cloudinary de reddeder)
        Map<?, ?> uploadResult = cloudinary.uploader()
                .upload(file.getBytes(), ObjectUtils.asMap("resource_type", "image"));
        String url = uploadResult.get("secure_url").toString();

        // 2. Veritabanına kaydet
        Photo photo = new Photo();
        photo.setImageUrl(url);
        photo.setPublicId(uploadResult.get("public_id").toString());
        photo.setUploaderName(name);
        photoRepository.save(photo);

        return url;
    }

    @Override
    public List<Photo> getAllPhotos() {
        return photoRepository.findAll();
    }

    @Override
    public void deletePhoto(Long id) {
        Photo photo = photoRepository.findById(id)
                .orElseThrow(() -> new PhotoNotFoundException(id));

        // Eski fotoğraflarda publicId olmayabilir
        if (photo.getPublicId() != null && !photo.getPublicId().isEmpty()) {
            try {
                cloudinary.uploader().destroy(photo.getPublicId(), ObjectUtils.emptyMap());
            } catch (Exception e) {
                log.warn("Fotoğraf Cloudinary'den silinemedi (id: {})", id, e);
            }
        }

        photoRepository.delete(photo);
    }

    @Override
    @Transactional
    public void likePhoto(Long id) {
        if (photoRepository.incrementLikeCount(id) == 0) {
            throw new PhotoNotFoundException(id);
        }
    }

    @Override
    @Transactional
    public void unLikePhoto(Long id) {
        if (photoRepository.decrementLikeCount(id) == 0) {
            throw new PhotoNotFoundException(id);
        }
    }

    @Override
    public void downloadAllPhotosAsZip(OutputStream outputStream) throws IOException {
        try (ZipOutputStream zos = new ZipOutputStream(outputStream)) {
            for (Photo photo : getAllPhotos()) {
                byte[] image;
                try {
                    image = fetchImage(photo.getImageUrl());
                } catch (Exception e) {
                    // Tek bir fotoğraf indirilemezse arşivin kalanı yine de hazırlanır
                    log.warn("Fotoğraf ZIP'e eklenemedi (id: {})", photo.getId(), e);
                    continue;
                }
                zos.putNextEntry(new ZipEntry(zipEntryName(photo)));
                zos.write(image);
                zos.closeEntry();
            }
        }
    }

    private byte[] fetchImage(String imageUrl) throws IOException {
        URLConnection connection = URI.create(imageUrl).toURL().openConnection();
        connection.setConnectTimeout(TIMEOUT_MS);
        connection.setReadTimeout(TIMEOUT_MS);
        try (InputStream is = connection.getInputStream()) {
            return is.readAllBytes();
        }
    }

    // Her misafir için bir klasör: "Ad Soyad/fotograf_12.jpg"
    private String zipEntryName(Photo photo) {
        String folder = photo.getUploaderName() == null ? "" : photo.getUploaderName();
        folder = folder.replaceAll("[\\\\/:*?\"<>|]", "_").replaceAll("^\\.+|\\.+$", "").trim();
        if (folder.isEmpty()) {
            folder = "Bilinmeyen";
        }
        String url = photo.getImageUrl();
        String extension = url.substring(url.lastIndexOf('.') + 1);
        if (!extension.matches("[A-Za-z0-9]{2,5}")) {
            extension = "jpg";
        }
        return folder + "/fotograf_" + photo.getId() + "." + extension;
    }
}
