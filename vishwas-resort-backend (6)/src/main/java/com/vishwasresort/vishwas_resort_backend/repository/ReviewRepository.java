package com.vishwasresort.vishwas_resort_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

import com.vishwasresort.vishwas_resort_backend.entity.Review;
import com.vishwasresort.vishwas_resort_backend.entity.BookingStatus;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByStatusOrderByIdDesc(BookingStatus status);

    List<Review> findAllByOrderByIdDesc();

    List<Review> findByVisibleTrueOrderByIdDesc();

    // Optimized with JOIN FETCH to fetch the user in a single database round-trip
    @Query("SELECT r FROM Review r JOIN FETCH r.user WHERE r.user.id = :userId ORDER BY r.id DESC")
    List<Review> findByUserIdOrderByIdDesc(@Param("userId") Long userId);

}
