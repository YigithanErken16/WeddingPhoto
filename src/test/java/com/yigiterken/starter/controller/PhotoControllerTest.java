package com.yigiterken.starter.controller;

import com.yigiterken.starter.controller.impl.PhotoControllerImpl;
import com.yigiterken.starter.exception.PhotoNotFoundException;
import com.yigiterken.starter.model.Photo;
import com.yigiterken.starter.service.IPhotoService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(PhotoControllerImpl.class)
@TestPropertySource(properties = {
        "admin.password=test-sifre",
        "app.cors.allowed-origins=https://izinli.example"
})
class PhotoControllerTest {

    private static final String BASE = "/rest/api/photo";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private IPhotoService photoService;

    @Test
    void uploadReturnsImageUrl() throws Exception {
        when(photoService.uploadPhoto(any(), eq("Ali"))).thenReturn("https://img/1.jpg");

        mockMvc.perform(multipart(BASE + "/upload")
                        .file(new MockMultipartFile("file", "a.jpg", "image/jpeg", new byte[]{1}))
                        .param("uploaderName", "Ali"))
                .andExpect(status().isOk())
                .andExpect(content().string("https://img/1.jpg"));
    }

    @Test
    void listDoesNotExposePublicId() throws Exception {
        Photo photo = new Photo();
        photo.setUploaderName("Ali");
        photo.setPublicId("gizli-id");
        when(photoService.getAllPhotos()).thenReturn(List.of(photo));

        mockMvc.perform(get(BASE + "/list"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].uploaderName").value("Ali"))
                .andExpect(jsonPath("$[0].publicId").doesNotExist());
    }

    @Test
    void deleteRequiresCorrectPassword() throws Exception {
        mockMvc.perform(delete(BASE + "/delete/1")).andExpect(status().isUnauthorized());
        mockMvc.perform(delete(BASE + "/delete/1").header("X-Admin-Password", "yanlis"))
                .andExpect(status().isUnauthorized());
        verify(photoService, never()).deletePhoto(anyLong());

        mockMvc.perform(delete(BASE + "/delete/1").header("X-Admin-Password", "test-sifre"))
                .andExpect(status().isOk());
        verify(photoService).deletePhoto(1L);
    }

    @Test
    void downloadRequiresPassword() throws Exception {
        mockMvc.perform(get(BASE + "/download-all")).andExpect(status().isUnauthorized());
        verify(photoService, never()).downloadAllPhotosAsZip(any());

        mockMvc.perform(get(BASE + "/download-all").header("X-Admin-Password", "test-sifre"))
                .andExpect(status().isOk())
                .andExpect(content().contentType("application/zip"));
    }

    @Test
    void likingMissingPhotoReturns404() throws Exception {
        doThrow(new PhotoNotFoundException(99L)).when(photoService).likePhoto(99L);

        mockMvc.perform(post(BASE + "/like/99")).andExpect(status().isNotFound());
    }

    @Test
    void corsAllowsOnlyConfiguredOrigin() throws Exception {
        mockMvc.perform(get(BASE + "/list").header("Origin", "https://izinli.example"))
                .andExpect(status().isOk());
        mockMvc.perform(get(BASE + "/list").header("Origin", "https://baska.example"))
                .andExpect(status().isForbidden());
    }
}
