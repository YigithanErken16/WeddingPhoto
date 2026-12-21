package com.yigiterken.starter.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@Table(name = "photos")
public class Photo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String uploaderName;

    private String imageUrl;

    // Cloudinary'den silmek için gerekli, istemciye gönderilmez
    @JsonIgnore
    private String publicId;

    private LocalDateTime uploadedAt;

    private int likeCount = 0;

    @PrePersist
    protected void onCreate() {
        uploadedAt = LocalDateTime.now();
    }
}
