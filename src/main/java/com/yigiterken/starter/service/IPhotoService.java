package com.yigiterken.starter.service;

import com.yigiterken.starter.model.Photo;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.OutputStream;
import java.util.List;

public interface IPhotoService {

    String uploadPhoto(MultipartFile file, String uploaderName) throws IOException;

    List<Photo> getAllPhotos();

    void deletePhoto(Long id);

    void likePhoto(Long id);

    void unLikePhoto(Long id);

    void downloadAllPhotosAsZip(OutputStream outputStream) throws IOException;
}
