package com.yigiterken.starter.model;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Data
@Table(name="photos")
public class Photo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String uploaderName;

    private String imageUrl;

    private String publicId;

    private LocalDateTime uploadedAt;

    private int likeCount =0;

    @PrePersist
    protected void onCreate(){
        uploadedAt = LocalDateTime.now();
    }

    public void increaseLikeCount(){
        this.likeCount++;
    }
    public void decreaseLikeCount(){
        this.likeCount--;
    }
}