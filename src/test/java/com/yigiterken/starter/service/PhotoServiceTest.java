package com.yigiterken.starter.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.Uploader;
import com.yigiterken.starter.exception.PhotoNotFoundException;
import com.yigiterken.starter.model.Photo;
import com.yigiterken.starter.repository.PhotoRepository;
import com.yigiterken.starter.service.impl.PhotoServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PhotoServiceTest {

    @Mock
    private Cloudinary cloudinary;
    @Mock
    private Uploader uploader;
    @Mock
    private PhotoRepository photoRepository;
    @InjectMocks
    private PhotoServiceImpl photoService;

    @Test
    void uploadSavesPhoto() throws IOException {
        when(cloudinary.uploader()).thenReturn(uploader);
        when(uploader.upload(any(), any())).thenReturn(Map.of("secure_url", "https://img/1.jpg", "public_id", "p1"));

        String url = photoService.uploadPhoto(image("image/jpeg"), "  Ali Veli ");

        ArgumentCaptor<Photo> saved = ArgumentCaptor.forClass(Photo.class);
        verify(photoRepository).save(saved.capture());
        assertThat(url).isEqualTo("https://img/1.jpg");
        assertThat(saved.getValue().getUploaderName()).isEqualTo("Ali Veli");
        assertThat(saved.getValue().getPublicId()).isEqualTo("p1");
    }

    @Test
    void uploadRejectsInvalidInput() {
        assertThatThrownBy(() -> photoService.uploadPhoto(image("application/pdf"), "Ali"))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> photoService.uploadPhoto(image("image/jpeg"), "   "))
                .isInstanceOf(IllegalArgumentException.class);
        verifyNoInteractions(cloudinary, photoRepository);
    }

    @Test
    void photoIsDeletedEvenIfCloudinaryFails() throws IOException {
        Photo photo = photo(1L, "Ali", "https://img/1.jpg");
        photo.setPublicId("p1");
        when(photoRepository.findById(1L)).thenReturn(Optional.of(photo));
        when(cloudinary.uploader()).thenReturn(uploader);
        when(uploader.destroy(any(), any())).thenThrow(new IOException("bağlantı yok"));

        photoService.deletePhoto(1L);

        verify(photoRepository).delete(photo);
    }

    @Test
    void likingMissingPhotoThrows() {
        when(photoRepository.incrementLikeCount(5L)).thenReturn(0);

        assertThatThrownBy(() -> photoService.likePhoto(5L)).isInstanceOf(PhotoNotFoundException.class);
    }

    @Test
    void zipGroupsByGuestAndSkipsBrokenPhotos(@TempDir Path dir) throws IOException {
        String url = Files.write(dir.resolve("foto.png"), new byte[]{1, 2, 3}).toUri().toString();
        when(photoRepository.findAll()).thenReturn(List.of(
                photo(1L, "Ali Veli", url),
                photo(2L, "Ayşe", dir.resolve("yok.png").toUri().toString()),
                photo(3L, "../kotu", url)));

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        photoService.downloadAllPhotosAsZip(out);

        List<String> names = new ArrayList<>();
        try (ZipInputStream zip = new ZipInputStream(new ByteArrayInputStream(out.toByteArray()))) {
            for (ZipEntry entry; (entry = zip.getNextEntry()) != null; ) {
                names.add(entry.getName());
                assertThat(zip.readAllBytes()).containsExactly(1, 2, 3);
            }
        }
        assertThat(names).containsExactly("Ali Veli/fotograf_1.png", "_kotu/fotograf_3.png");
    }

    private static MockMultipartFile image(String contentType) {
        return new MockMultipartFile("file", "foto", contentType, new byte[]{1});
    }

    private static Photo photo(Long id, String name, String url) {
        Photo photo = new Photo();
        photo.setId(id);
        photo.setUploaderName(name);
        photo.setImageUrl(url);
        return photo;
    }
}
