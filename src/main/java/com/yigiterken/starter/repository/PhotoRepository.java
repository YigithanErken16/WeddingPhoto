package com.yigiterken.starter.repository;

import com.yigiterken.starter.model.Photo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PhotoRepository extends JpaRepository<Photo, Long> {

    // Sayaç veritabanında artırılır; aynı anda gelen beğeniler birbirini ezmez
    @Modifying
    @Query("update Photo p set p.likeCount = p.likeCount + 1 where p.id = :id")
    int incrementLikeCount(@Param("id") Long id);

    // Sayaç sıfırın altına düşmez
    @Modifying
    @Query("update Photo p set p.likeCount = case when p.likeCount > 0 then p.likeCount - 1 else 0 end where p.id = :id")
    int decrementLikeCount(@Param("id") Long id);
}
