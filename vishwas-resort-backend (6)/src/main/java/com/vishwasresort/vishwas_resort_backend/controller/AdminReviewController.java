package com.vishwasresort.vishwas_resort_backend.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.vishwasresort.vishwas_resort_backend.dto.AdminReviewRequest;
import com.vishwasresort.vishwas_resort_backend.dto.FeaturedRequest;
import com.vishwasresort.vishwas_resort_backend.dto.VisibilityRequest;
import com.vishwasresort.vishwas_resort_backend.entity.Review;
import com.vishwasresort.vishwas_resort_backend.service.ReviewService;

/**
 * Backs the Admin Reviews panel (AdminReviews.jsx): full CRUD over every
 * review, independent of the guest-facing /api/reviews endpoints.
 */
@RestController
@RequestMapping("/api/admin/reviews")
public class AdminReviewController {

    @Autowired
    private ReviewService reviewService;

    @GetMapping
    public List<Review> getAllReviews() {
        return reviewService.getAllReviews();
    }

    @PostMapping
    public Review createReview(@Valid @RequestBody AdminReviewRequest request) {
        return reviewService.adminCreateReview(request);
    }

    @PutMapping("/{id}")
    public Review updateReview(@PathVariable Long id, @Valid @RequestBody AdminReviewRequest request) {
        return reviewService.adminUpdateReview(id, request);
    }

    @PutMapping("/{id}/visibility")
    public Review updateVisibility(@PathVariable Long id, @RequestBody VisibilityRequest request) {
        return reviewService.updateVisibility(id, request.isVisible());
    }

    @PutMapping("/{id}/featured")
    public Review updateFeatured(@PathVariable Long id, @RequestBody FeaturedRequest request) {
        return reviewService.updateFeatured(id, request.isFeatured());
    }

    @DeleteMapping("/{id}")
    public void deleteReview(@PathVariable Long id) {
        reviewService.deleteReview(id);
    }
}
