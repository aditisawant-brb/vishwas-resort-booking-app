package com.vishwasresort.vishwas_resort_backend.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.vishwasresort.vishwas_resort_backend.dto.AdminReviewRequest;
import com.vishwasresort.vishwas_resort_backend.dto.ReviewRequest;
import com.vishwasresort.vishwas_resort_backend.entity.BookingStatus;
import com.vishwasresort.vishwas_resort_backend.entity.Review;
import com.vishwasresort.vishwas_resort_backend.entity.User;
import com.vishwasresort.vishwas_resort_backend.repository.ReviewRepository;
import com.vishwasresort.vishwas_resort_backend.repository.UserRepository;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ReviewMediaStorageService mediaStorageService;

    public Review saveReview(ReviewRequest request, Long userId, MultipartFile[] media) {

        Review review = new Review();

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        review.setName(request.getName());
        review.setRating(request.getRating());
        review.setReview(request.getReview());
        review.setUser(user);

        // Validates + saves files to disk and returns their public URL
        // paths; throws (400, caught by GlobalExceptionHandler) if any file
        // is too large or an unsupported type, before anything is persisted.
        review.setMediaPaths(mediaStorageService.storeAll(media));

        review.setStatus(BookingStatus.PENDING);
        // Guests never control this - every guest-submitted review starts
        // out not featured until an admin promotes it.
        review.setFeatured(false);

        return reviewRepository.save(review);
    }

    public List<Review> getAllReviews() {
        return reviewRepository.findAllByOrderByIdDesc();
    }

    // The landing page only ever shows reviews an admin has explicitly published.
    public List<Review> getApprovedReviews() {
        return reviewRepository.findByVisibleTrueOrderByIdDesc();
    }

    public Review updateStatus(Long id, BookingStatus status) {
        Review review = reviewRepository.findById(id).orElseThrow(() -> new RuntimeException("Review not found"));

        // Rejected reviews never get shown, so there's no reason to keep
        // their attached photos/videos taking up disk space - delete the
        // physical files and clear the references on the entity.
        if (status == BookingStatus.REJECTED) {
            mediaStorageService.deleteAll(review.getMediaPaths());
            review.getMediaPaths().clear();
        }

        review.setStatus(status);
        review.setVisible(status == BookingStatus.CONFIRMED);
        return reviewRepository.save(review);
    }

    public List<Review> getReviewsForUser(Long userId) {
        return reviewRepository.findByUserIdOrderByIdDesc(userId);
    }

    // ===========================================
    // ADMIN REVIEWS PANEL (direct CRUD, no booking/user tie required)
    // ===========================================

    public Review adminCreateReview(AdminReviewRequest request) {
        Review review = new Review();
        applyAdminRequest(review, request);
        // Admin-authored reviews are considered pre-approved.
        review.setStatus(BookingStatus.CONFIRMED);
        return reviewRepository.save(review);
    }

    public Review adminUpdateReview(Long id, AdminReviewRequest request) {
        Review review = reviewRepository.findById(id).orElseThrow(() -> new RuntimeException("Review not found"));
        applyAdminRequest(review, request);
        return reviewRepository.save(review);
    }

    public Review updateVisibility(Long id, boolean visible) {
        Review review = reviewRepository.findById(id).orElseThrow(() -> new RuntimeException("Review not found"));
        review.setVisible(visible);
        if (visible) review.setStatus(BookingStatus.CONFIRMED);
        return reviewRepository.save(review);
    }

    public Review updateFeatured(Long id, boolean featured) {
        Review review = reviewRepository.findById(id).orElseThrow(() -> new RuntimeException("Review not found"));
        review.setFeatured(featured);
        return reviewRepository.save(review);
    }

    public void deleteReview(Long id) {
        Review review = reviewRepository.findById(id).orElseThrow(() -> new RuntimeException("Review not found"));
        mediaStorageService.deleteAll(review.getMediaPaths());
        reviewRepository.deleteById(id);
    }

    private void applyAdminRequest(Review review, AdminReviewRequest request) {
        review.setName(request.getName());
        review.setCity(request.getCity());
        review.setRating(request.getRating());
        review.setReview(request.getReview());
        review.setVisible(request.isVisible());
        review.setFeatured(request.isFeatured());
    }
}
