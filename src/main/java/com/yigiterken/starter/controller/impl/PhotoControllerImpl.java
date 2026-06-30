package com.yigiterken.starter.controller.impl;

import com.yigiterken.starter.controller.IPhotoController;
import com.yigiterken.starter.model.Photo;
import com.yigiterken.starter.service.IPhotoService;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/rest/api/photo")
@CrossOrigin(origins = "*")
public class PhotoControllerImpl implements IPhotoController {


    private final IPhotoService photoService;

    @Value("${admin.password}")
    private String adminPassword;

    public PhotoControllerImpl(IPhotoService photoService){
        this.photoService = photoService;
    }



    @PostMapping("/upload")
    @Override
    public ResponseEntity<String> uploadPhoto(@RequestParam("file") MultipartFile file,
                                              @RequestParam("uploaderName") String uploaderName) throws IOException {

        String imageUrl = photoService.uploadPhoto(file,uploaderName);
        return ResponseEntity.ok(imageUrl);

    }

    @GetMapping("/list")
    @Override
    public ResponseEntity<List<Photo>> getAllPhotos() {
        return ResponseEntity.ok(photoService.getAllPhotos());
    }

    @DeleteMapping("/delete/{id}")
    @Override
    public ResponseEntity<String> deletePhoto(@PathVariable Long id,
                                              @RequestParam(value = "adminPassword", required = false) String adminPasswordInput) {
        if (adminPasswordInput == null || !adminPasswordInput.equals(adminPassword)) {
            return ResponseEntity.status(401).body("Hatalı şifre!");
        }
        try {
            photoService.deletePhoto(id);
            return ResponseEntity.ok("Fotoğraf başarıyla silindi");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Silme hatası: " + e.getMessage());
        }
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

    @GetMapping(value = "/download-all", produces = "application/zip")
    @Override
    public void downloadAllPhotosAsZip(HttpServletResponse response,
                                       @RequestParam(value = "adminPassword", required = false) String adminPasswordInput) {
        if (adminPasswordInput == null || !adminPasswordInput.equals(adminPassword)) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }
        response.setStatus(HttpServletResponse.SC_OK);
        response.addHeader("Content-Disposition", "attachment; filename=\"dugun_fotograflari.zip\"");

        try {
            photoService.downloadAllPhotosAsZip(response.getOutputStream());
        } catch (IOException e) {
            System.err.println("Tarayıcıya veri gönderilirken hata oluştu: " + e.getMessage());
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
        }
    }
}