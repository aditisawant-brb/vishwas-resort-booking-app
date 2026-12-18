package com.vishwasresort.vishwas_resort_backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.vishwasresort.vishwas_resort_backend.dto.GalleryImageRequest;
import com.vishwasresort.vishwas_resort_backend.entity.GalleryImage;
import com.vishwasresort.vishwas_resort_backend.service.GalleryService;

@RestController
@RequestMapping("/api/admin/gallery")
public class AdminGalleryController {

    private final GalleryService galleryService;

    public AdminGalleryController(GalleryService galleryService) {
        this.galleryService = galleryService;
    }

    @GetMapping
    public List<GalleryImage> getAllImages() {
        return galleryService.getAllImages();
    }

    @PostMapping
    public GalleryImage addImage(@Valid @RequestBody GalleryImageRequest request) {
        return galleryService.addImage(request);
    }

    @DeleteMapping("/{id}")
    public void deleteImage(@PathVariable Long id) {
        galleryService.deleteImage(id);
    }
}
