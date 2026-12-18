package com.vishwasresort.vishwas_resort_backend.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

/**
 * Handles everything to do with review photo/video attachments actually
 * touching disk: validating what was uploaded, saving it under
 * uploads/reviews, and deleting files again when a review is rejected or
 * removed (so storage doesn't grow forever with media nobody approved).
 */
@Service
public class ReviewMediaStorageService {

    // Keep this in sync with spring.servlet.multipart.max-file-size.
    private static final long MAX_FILE_SIZE_BYTES = 10L * 1024 * 1024; // 10MB

    private static final Set<String> ALLOWED_IMAGE_TYPES = Set.of(
            "image/jpeg", "image/png", "image/webp", "image/gif");

    private static final Set<String> ALLOWED_VIDEO_TYPES = Set.of(
            "video/mp4", "video/webm", "video/quicktime");

    @Value("${app.upload.review-media-dir:uploads/reviews}")
    private String uploadDir;

    /**
     * Validates and saves every file in {@code files}, returning the public
     * URL path (e.g. "/uploads/reviews/uuid-name.jpg") for each one so it
     * can be stored on the Review entity. Throws RuntimeException (caught by
     * GlobalExceptionHandler -> 400) on the first invalid file; nothing
     * partially-valid is left on disk in that case.
     */
    public List<String> storeAll(MultipartFile[] files) {
        List<String> savedPaths = new ArrayList<>();
        if (files == null) return savedPaths;

        try {
            Path directory = Path.of(uploadDir);
            Files.createDirectories(directory);

            for (MultipartFile file : files) {
                if (file == null || file.isEmpty()) continue;
                validate(file);

                String original = file.getOriginalFilename() == null ? "file" : file.getOriginalFilename();
                String safeName = original.replaceAll("[^a-zA-Z0-9._-]", "_");
                String storedName = UUID.randomUUID() + "-" + safeName;

                Path destination = directory.resolve(storedName);
                file.transferTo(destination);

                savedPaths.add("/" + uploadDir + "/" + storedName);
            }
        } catch (IOException ex) {
            // Roll back anything we already wrote for this request.
            deleteAll(savedPaths);
            throw new RuntimeException("Could not save uploaded media.");
        }

        return savedPaths;
    }

    private void validate(MultipartFile file) {
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new RuntimeException("File \"" + file.getOriginalFilename() + "\" exceeds the 10MB limit.");
        }
        String contentType = file.getContentType();
        boolean isImage = contentType != null && ALLOWED_IMAGE_TYPES.contains(contentType.toLowerCase());
        boolean isVideo = contentType != null && ALLOWED_VIDEO_TYPES.contains(contentType.toLowerCase());
        if (!isImage && !isVideo) {
            throw new RuntimeException("Unsupported file type: " + contentType
                    + ". Only JPEG/PNG/WEBP/GIF images and MP4/WEBM/MOV videos are allowed.");
        }
    }

    /** Deletes physical files for the given stored public paths (best-effort). */
    public void deleteAll(List<String> mediaPaths) {
        if (mediaPaths == null) return;
        for (String path : mediaPaths) {
            try {
                // Stored paths look like "/uploads/reviews/xxx.jpg" - strip
                // the leading slash to get a filesystem-relative path again.
                String relative = path.startsWith("/") ? path.substring(1) : path;
                Files.deleteIfExists(Path.of(relative));
            } catch (IOException ex) {
                // Best-effort cleanup - log and move on rather than failing
                // the whole reject/delete operation over a missing file.
                System.err.println("Could not delete review media file: " + path + " (" + ex.getMessage() + ")");
            }
        }
    }
}
