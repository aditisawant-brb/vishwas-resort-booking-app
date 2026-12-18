package com.vishwasresort.vishwas_resort_backend.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import jakarta.validation.Valid;

import com.vishwasresort.vishwas_resort_backend.dto.ReviewRequest;
import com.vishwasresort.vishwas_resort_backend.entity.Review;
import com.vishwasresort.vishwas_resort_backend.entity.BookingStatus;
import com.vishwasresort.vishwas_resort_backend.service.ReviewService;
import com.vishwasresort.vishwas_resort_backend.service.SimpleTokenService;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    @Autowired
    private SimpleTokenService tokenService;

    // Now consumes multipart/form-data instead of JSON so the guest can
    // attach photos/videos alongside the text fields in one request.
    // "media" is optional and repeatable - the frontend appends one entry
    // per selected file under the same field name.
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Review createReview(@RequestHeader(value = "Authorization", required = false) String authorization,
                               @Valid ReviewRequest request,
                               @RequestParam(value = "media", required = false) MultipartFile[] media) {
        return reviewService.saveReview(request, tokenService.userIdFrom(authorization), media);
    }

    @GetMapping
    public List<Review> getAllReviews() {
        return reviewService.getAllReviews();
    }

    @GetMapping("/approved")
    public List<Review> getApprovedReviews() {
        return reviewService.getApprovedReviews();
    }

    @PutMapping("/{id}/status")
    public Review updateStatus(@PathVariable Long id, @RequestParam BookingStatus status) {
        return reviewService.updateStatus(id, status);
    }

    @GetMapping("/my")
    public List<Review> getMyReviews(@RequestHeader(value = "Authorization", required = false) String authorization) {
        return reviewService.getReviewsForUser(requireUserId(authorization));
    }

    private Long requireUserId(String authorization) {
        Long userId = tokenService.userIdFrom(authorization);
        if (userId == null) throw new RuntimeException("Invalid credentials.");
        return userId;
    }
}
