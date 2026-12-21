package com.yigiterken.starter.controller;

import com.yigiterken.starter.model.Photo;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

public interface IPhotoController {

    ResponseEntity<String> uploadPhoto(MultipartFile file, String uploaderName) throws IOException;

    ResponseEntity<List<Photo>> getAllPhotos();

    ResponseEntity<String> deletePhoto(Long id, String adminPassword);

    ResponseEntity<Void> likePhoto(Long id);

    ResponseEntity<Void> unLikePhoto(Long id);

    void downloadAllPhotosAsZip(HttpServletResponse response, String adminPassword) throws IOException;
}
