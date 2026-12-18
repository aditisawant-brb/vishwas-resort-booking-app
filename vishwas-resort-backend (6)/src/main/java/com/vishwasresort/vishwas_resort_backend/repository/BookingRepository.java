package com.vishwasresort.vishwas_resort_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.List;
import java.time.LocalDate;

import com.vishwasresort.vishwas_resort_backend.entity.Booking;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    // Optimized single database round-trip fetch
    @Query("SELECT b FROM Booking b JOIN FETCH b.user WHERE b.user.id = :userId ORDER BY b.updatedAt DESC")
    List<Booking> findByUserIdOrderByUpdatedAtDesc(@Param("userId") Long userId);

    @Query("SELECT b FROM Booking b JOIN FETCH b.user WHERE b.user.id = :userId ORDER BY b.updatedAt DESC")
    List<Booking> findTopByUserIdOrderByUpdatedAtDescInternal(@Param("userId") Long userId);

    // Clean wrapper to preserve your service layer logic signatures
    default Optional<Booking> findTopByUserIdOrderByUpdatedAtDesc(Long userId) {
        return findTopByUserIdOrderByUpdatedAtDescInternal(userId).stream().findFirst();
    }

    // Bookings still awaiting admin approval
    @Query("SELECT b FROM Booking b WHERE b.status = com.vishwasresort.vishwas_resort_backend.entity.BookingStatus.PENDING ORDER BY b.createdAt ASC")
    List<Booking> findPendingBookings();

    // Confirmed bookings whose check-in date is today or later
    @Query("SELECT b FROM Booking b WHERE b.status = com.vishwasresort.vishwas_resort_backend.entity.BookingStatus.CONFIRMED AND b.checkInDate >= CURRENT_DATE ORDER BY b.checkInDate ASC")
    List<Booking> findUpcomingConfirmedBookings();

    // Confirmed, upcoming/current-stay bookings the kitchen needs to plan meals for
    @Query("SELECT b FROM Booking b WHERE b.status IN (com.vishwasresort.vishwas_resort_backend.entity.BookingStatus.CONFIRMED, com.vishwasresort.vishwas_resort_backend.entity.BookingStatus.CHECKED_IN) AND (b.checkOutDate IS NULL OR b.checkOutDate >= CURRENT_DATE)")
    List<Booking> findBookingsForKitchenPlanning();

    // Confirmed/checked-in bookings whose stay overlaps [startDate, endDate]
    // - used for the kitchen procurement forecast.
    @Query("SELECT b FROM Booking b WHERE b.status IN (com.vishwasresort.vishwas_resort_backend.entity.BookingStatus.CONFIRMED, com.vishwasresort.vishwas_resort_backend.entity.BookingStatus.CHECKED_IN) " +
           "AND b.checkInDate <= :endDate AND b.checkOutDate >= :startDate")
    List<Booking> findBookingsOverlappingRange(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("""
    SELECT b FROM Booking b
    WHERE b.status IN (
        com.vishwasresort.vishwas_resort_backend.entity.BookingStatus.CONFIRMED,
        com.vishwasresort.vishwas_resort_backend.entity.BookingStatus.CHECKED_IN
    )
    AND b.checkInDate < :checkOutDate
    AND b.checkOutDate > :checkInDate
""")
List<Booking> findActiveBookingsOverlappingStay(
        @Param("checkInDate") LocalDate checkInDate,
        @Param("checkOutDate") LocalDate checkOutDate
);

}