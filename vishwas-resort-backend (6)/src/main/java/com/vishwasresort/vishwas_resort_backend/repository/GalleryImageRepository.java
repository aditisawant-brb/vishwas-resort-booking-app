package com.vishwasresort.vishwas_resort_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

import com.vishwasresort.vishwas_resort_backend.entity.GalleryImage;

public interface GalleryImageRepository extends JpaRepository<GalleryImage, Long> {
    List<GalleryImage> findAllByOrderByCreatedAtDesc();
}
