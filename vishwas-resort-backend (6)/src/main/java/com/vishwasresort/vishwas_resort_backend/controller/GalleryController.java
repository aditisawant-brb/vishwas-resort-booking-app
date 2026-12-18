package com.vishwasresort.vishwas_resort_backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.vishwasresort.vishwas_resort_backend.entity.GalleryImage;
import com.vishwasresort.vishwas_resort_backend.service.GalleryService;

/** Read-only, public - used by the landing page gallery section. */
@RestController
@RequestMapping("/api/gallery")
public class GalleryController {

    private final GalleryService galleryService;

    public GalleryController(GalleryService galleryService) {
        this.galleryService = galleryService;
    }

    @GetMapping
    public List<GalleryImage> getAllImages() {
        return galleryService.getAllImages();
    }
}
