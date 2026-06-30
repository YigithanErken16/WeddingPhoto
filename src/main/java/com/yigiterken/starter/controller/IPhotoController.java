package com.yigiterken.starter.controller;

import com.yigiterken.starter.model.Photo;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

public interface IPhotoController {

    public ResponseEntity<String> uploadPhoto(MultipartFile file,String uploaderName) throws IOException;

    public ResponseEntity<List<Photo>> getAllPhotos();

    public ResponseEntity<String> deletePhoto(Long id, String adminPassword);

    public ResponseEntity<Void> likePhoto(Long id);

    public ResponseEntity<Void> unLikePhoto(Long id);

    public void downloadAllPhotosAsZip(HttpServletResponse response, String adminPassword);
}