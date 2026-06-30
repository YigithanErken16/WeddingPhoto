package com.yigiterken.starter.service;

import com.yigiterken.starter.model.Photo;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.OutputStream;
import java.util.List;

public interface IPhotoService {

    public String uploadPhoto(MultipartFile file,String uploaderName) throws IOException;

    public List<Photo> getAllPhotos();

    public void deletePhoto(Long id) throws IOException;

    public void likePhoto(Long id);

    public void unLikePhoto(Long id);

    public void downloadAllPhotosAsZip(OutputStream outputStream);
}
