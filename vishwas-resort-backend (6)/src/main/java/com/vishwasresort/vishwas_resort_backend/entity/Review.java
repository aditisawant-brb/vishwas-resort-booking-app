package com.vishwasresort.vishwas_resort_backend.entity;

import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Change this from Long to a proper relationship mapping
    // Nullable because admin-authored reviews (added directly from the Admin
    // Reviews panel) are not tied to any guest user account.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = true)
    private User user;

    @NotBlank
    private String name;

    // Optional guest city, shown alongside the name on the landing page.
    private String city;

    @Min(1)
    @Max(5)
    private Integer rating;

    @NotBlank
    private String review;

    @Enumerated(EnumType.STRING)
    private BookingStatus status = BookingStatus.PENDING;

    // Drives whether the review shows on the public landing page.
    // Customer-submitted reviews default to false until an admin approves them;
    // admin-authored reviews can be published immediately.
    private boolean visible = false;

    // Whether this review is highlighted/promoted (e.g. shown in a "featured"
    // section). This is an admin-only flag - guests never set it, and every
    // newly submitted review starts out not featured.
    @Column(name = "featured", nullable = false)
    private boolean featured = false;

    // Public URL paths (e.g. "/uploads/reviews/xxxx.jpg") for every image/
    // video the guest attached to this review. Stored in a separate
    // "review_media" table (one row per file) since a review can have any
    // number of attachments - a plain @Column can't model a 1-to-many list.
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "review_media", joinColumns = @JoinColumn(name = "review_id"))
    @Column(name = "media_path", length = 500)
    private List<String> mediaPaths = new ArrayList<>();

    public Review() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    // Update your Getter and Setter signatures to use the User object
    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Integer getRating() {
        return rating;
    }

    public void setRating(Integer rating) {
        this.rating = rating;
    }

    public String getReview() {
        return review;
    }

    public void setReview(String review) {
        this.review = review;
    }

    public BookingStatus getStatus() {
        return status;
    }

    public void setStatus(BookingStatus status) {
        this.status = status;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public boolean isVisible() {
        return visible;
    }

    public void setVisible(boolean visible) {
        this.visible = visible;
    }

    public boolean isFeatured() {
        return featured;
    }

    public void setFeatured(boolean featured) {
        this.featured = featured;
    }

    public List<String> getMediaPaths() {
        return mediaPaths;
    }

    public void setMediaPaths(List<String> mediaPaths) {
        this.mediaPaths = mediaPaths;
    }
}