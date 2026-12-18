package com.vishwasresort.vishwas_resort_backend.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.vishwasresort.vishwas_resort_backend.dto.GalleryImageRequest;
import com.vishwasresort.vishwas_resort_backend.entity.GalleryImage;
import com.vishwasresort.vishwas_resort_backend.repository.GalleryImageRepository;

@Service
public class GalleryService {

    @Autowired
    private GalleryImageRepository galleryImageRepository;

    public List<GalleryImage> getAllImages() {
        return galleryImageRepository.findAllByOrderByCreatedAtDesc();
    }

    public GalleryImage addImage(GalleryImageRequest request) {
        GalleryImage image = new GalleryImage();
        image.setImageUrl(request.getImageUrl());
        image.setCaption(request.getCaption());
        return galleryImageRepository.save(image);
    }

    public void deleteImage(Long id) {
        if (!galleryImageRepository.existsById(id)) {
            throw new RuntimeException("Image not found");
        }
        galleryImageRepository.deleteById(id);
    }
}
