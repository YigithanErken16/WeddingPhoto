package com.yigiterken.starter.controller.impl;

import com.yigiterken.starter.controller.IPhotoController;
import com.yigiterken.starter.exception.InvalidAdminPasswordException;
import com.yigiterken.starter.model.Photo;
import com.yigiterken.starter.service.IPhotoService;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;

@RestController
@RequestMapping("/rest/api/photo")
public class PhotoControllerImpl implements IPhotoController {

    // Şifre URL'de değil header'da taşınır; URL'ler sunucu kayıtlarına düşer
    private static final String ADMIN_HEADER = "X-Admin-Password";

    private final IPhotoService photoService;
    private final String adminPassword;

    public PhotoControllerImpl(IPhotoService photoService,
                               @Value("${admin.password}") String adminPassword) {
        if (adminPassword.isBlank()) {
            throw new IllegalStateException("admin.password boş olamaz");
        }
        this.photoService = photoService;
        this.adminPassword = adminPassword;
    }

    @PostMapping("/upload")
    @Override
    public ResponseEntity<String> uploadPhoto(@RequestParam("file") MultipartFile file,
                                              @RequestParam("uploaderName") String uploaderName) throws IOException {
        return ResponseEntity.ok(photoService.uploadPhoto(file, uploaderName));
    }

    @GetMapping("/list")
    @Override
    public ResponseEntity<List<Photo>> getAllPhotos() {
        return ResponseEntity.ok(photoService.getAllPhotos());
    }

    @DeleteMapping("/delete/{id}")
    @Override
    public ResponseEntity<String> deletePhoto(@PathVariable Long id,
                                              @RequestHeader(value = ADMIN_HEADER, required = false) String password) {
        checkAdmin(password);
        photoService.deletePhoto(id);
        return ResponseEntity.ok("Fotoğraf başarıyla silindi");
    }

    @PostMapping("/like/{id}")
    @Override
    public ResponseEntity<Void> likePhoto(@PathVariable Long id) {
        photoService.likePhoto(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/unlike/{id}")
    @Override
    public ResponseEntity<Void> unLikePhoto(@PathVariable Long id) {
        photoService.unLikePhoto(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/download-all")
    @Override
    public void downloadAllPhotosAsZip(HttpServletResponse response,
                                       @RequestHeader(value = ADMIN_HEADER, required = false) String password) throws IOException {
        checkAdmin(password);
        response.setContentType("application/zip");
        response.setHeader("Content-Disposition", "attachment; filename=\"dugun_fotograflari.zip\"");
        photoService.downloadAllPhotosAsZip(response.getOutputStream());
    }

    private void checkAdmin(String password) {
        // MessageDigest.isEqual sabit sürede karşılaştırır, şifre cevap süresinden tahmin edilemez
        if (password == null || !MessageDigest.isEqual(
                password.getBytes(StandardCharsets.UTF_8), adminPassword.getBytes(StandardCharsets.UTF_8))) {
            throw new InvalidAdminPasswordException();
        }
    }
}
