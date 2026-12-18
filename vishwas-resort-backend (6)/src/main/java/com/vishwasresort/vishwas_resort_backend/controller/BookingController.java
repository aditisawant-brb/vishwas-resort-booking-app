package com.vishwasresort.vishwas_resort_backend.controller;

import java.util.List;
import java.util.Map;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.vishwasresort.vishwas_resort_backend.dto.BookingRequest;
import com.vishwasresort.vishwas_resort_backend.entity.Booking;
import com.vishwasresort.vishwas_resort_backend.entity.BookingStatus;
import com.vishwasresort.vishwas_resort_backend.entity.PaymentStatus;
import com.vishwasresort.vishwas_resort_backend.service.BookingService;
import com.vishwasresort.vishwas_resort_backend.dto.ApproveBookingRequest;
import com.vishwasresort.vishwas_resort_backend.dto.TripDetailsRequest;
import com.vishwasresort.vishwas_resort_backend.dto.DiningPlanRequest;
import com.vishwasresort.vishwas_resort_backend.service.SimpleTokenService;
import com.vishwasresort.vishwas_resort_backend.service.UserService;
import com.vishwasresort.vishwas_resort_backend.dto.BookingSummaryResponse;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;
    private final SimpleTokenService tokenService;
    private final UserService userService;

    public BookingController(BookingService bookingService, SimpleTokenService tokenService, UserService userService) {
        this.bookingService = bookingService;
        this.tokenService = tokenService;
        this.userService = userService;
    }

    // ===========================================
    // CREATE BOOKING
    // ===========================================

    @PostMapping
    public Booking createBooking(@Valid @RequestBody BookingRequest request) {
        return bookingService.saveBooking(request);
    }

    @PostMapping("/details")
    public Booking saveTripDetails(@RequestHeader(value = "Authorization", required = false) String authorization,
                                   @RequestBody TripDetailsRequest request) {
        return bookingService.saveTripDetails(request, userService.getUserById(requireUserId(authorization)));
    }

    @GetMapping("/dining/packages")
    public java.util.Map<String, Object> diningPackages() {
        return java.util.Map.of("success", true, "data", java.util.List.of(
                java.util.Map.of("type", "VEG", "name", "Veg Package", "selectionLimit", "Any Two", "items", java.util.List.of("Paneer", "Dal", "Seasonal Vegetable", "Rice")),
                java.util.Map.of("type", "NON_VEG", "name", "Non-Veg Package", "selectionLimit", "Any One", "items", java.util.List.of("Chicken Curry", "Egg Curry", "Fish Curry"))));
    }

    @PostMapping("/dining-plan")
    public Booking saveDiningPlan(@RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody DiningPlanRequest request) {
        return bookingService.saveDiningPlan(request, requireUserId(authorization));
    }

    // ===========================================
    // SUBMIT BOOKING (UPDATED)
    // ===========================================
    @PostMapping("/{id}/submit")
    public Booking submitBooking(@PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody(required = false) BookingRequest request) {
        return bookingService.submitBooking(id, requireUserId(authorization), request);
    }

    private Long requireUserId(String authorization) {
        Long userId = tokenService.userIdFrom(authorization);
        if (userId == null) throw new RuntimeException("Invalid credentials.");
        return userId;
    }

    // ===========================================
    // GET ALL BOOKINGS
    // ===========================================

    @GetMapping
    public List<Booking> getAllBookings() {
        return bookingService.getAllBookings();
    }

    @GetMapping("/my")
    public List<Booking> getMyBookings(@RequestHeader(value = "Authorization", required = false) String authorization) {
        return bookingService.getBookingsForUser(requireUserId(authorization));
    }

    @GetMapping("/current")
    public ResponseEntity<?> getCurrentBooking(@RequestHeader(value = "Authorization", required = false) String authorization) {
        Long userId = tokenService.userIdFrom(authorization);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of(
                    "status", "error", "message", "Authentication state missing or corrupted. Access denied."));
        }

        return bookingService.getCurrentBooking(userId)
                .<ResponseEntity<?>>map(booking -> ResponseEntity.ok(toSummary(booking)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(
                        "status", "error", "message", "No active booking profile discovered for current request pipeline.")));
    }

    // ===========================================
    // GET BOOKING BY ID (owner or admin only)
    // ===========================================

    @GetMapping("/{id}")
    public Booking getBookingById(@PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authorization) {

        Booking booking = bookingService.getBookingById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (tokenService.isAdmin(authorization)) {
            return booking;
        }

        Long userId = requireUserId(authorization);
        if (booking.getUser() == null || !booking.getUser().getId().equals(userId)) {
            throw new RuntimeException("You cannot view this booking.");
        }

        return booking;
    }

    // ===========================================
    // PUBLIC AVAILABILITY CHECK (no guest PII exposed)
    // ===========================================
    @GetMapping("/availability")
    public List<Map<String, Object>> getAvailability() {
        return bookingService.getAvailabilitySnapshot();
    }

    // ===========================================
    // SUMMARY MAPPER (UPDATED)
    // ===========================================
    private BookingSummaryResponse toSummary(Booking booking) {
    int nights = booking.getNights() == null ? 0 : booking.getNights();
    if (booking.getCheckInDate() != null && booking.getCheckOutDate() != null && nights == 0) {
        nights = (int) java.time.temporal.ChronoUnit.DAYS.between(booking.getCheckInDate(), booking.getCheckOutDate());
    }
    String stay = stayDuration(booking.getCheckInDate(), booking.getCheckOutDate(), nights);
    String phone = booking.getPhone() == null || booking.getPhone().isBlank() ? "" : "(+91) " + booking.getPhone();
    String[] status = switch (booking.getStatus()) {
        case CONFIRMED -> new String[] { "STATUS: CONFIRMED", "Your booking is confirmed. We look forward to welcoming you." };
        case REJECTED -> new String[] { "STATUS: REJECTED", "This booking request could not be approved." };
        case CANCELLED_REFUND_PENDING, CANCELLED_REFUNDED, CANCELLED_NO_REFUND -> new String[] { "STATUS: CANCELLED", "This booking has been cancelled." };
        default -> new String[] { "STATUS: SUBMITTED - PENDING APPROVAL", "Your request is under review. Our team will contact you within 24 hours." };
    };

    Double totalAmount = booking.getTotalAmount() == null ? 0.0 : booking.getTotalAmount();
    
    // Calculate total guests fallback if not set directly in entity
    int adults = value(booking.getAdults());
    int children = value(booking.getChildren());
    int totalGuests = booking.getTotalGuests() != null ? booking.getTotalGuests() : (adults + children);

        return new BookingSummaryResponse(
                totalAmount,
                totalGuests,
                booking.getRatePerPersonApplied(),
                booking.getPricingTierMessage(),
                booking.getFullName(), booking.getEmail(), phone,
                "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80",
                stay, nights, value(booking.getAdults()), value(booking.getChildren()),
                includesWeekend(booking.getCheckInDate(), booking.getCheckOutDate()), status[0], status[1],
                value(booking.getVegGuests()), value(booking.getNonVegGuests()), value(booking.getJainGuests()),
                value(booking.getVegSelections()), value(booking.getNonVegSelections()),
                value(booking.getIdType()), booking.getIdDocumentPath() != null && !booking.getIdDocumentPath().isBlank());
    }

    private int value(Integer value) { return value == null ? 0 : value; }
    private String value(String value) { return value == null ? "" : value; }

    private String stayDuration(LocalDate checkIn, LocalDate checkOut, int nights) {
        if (checkIn == null || checkOut == null) return nights + " Nights";
        DateTimeFormatter format = DateTimeFormatter.ofPattern("dd MMM", Locale.ENGLISH);
        return nights + " Nights (" + checkIn.format(format) + " - " + checkOut.format(format) + ")";
    }

    private boolean includesWeekend(LocalDate checkIn, LocalDate checkOut) {
        if (checkIn == null || checkOut == null) return false;
        for (LocalDate day = checkIn; day.isBefore(checkOut); day = day.plusDays(1)) {
            if (day.getDayOfWeek() == DayOfWeek.SATURDAY || day.getDayOfWeek() == DayOfWeek.SUNDAY) return true;
        }
        return false;
    }

    // ===========================================
    // UPDATE BOOKING STATUS
    // ===========================================

    @PutMapping("/{id}/status")
    public Booking updateBookingStatus(@PathVariable Long id, @RequestParam BookingStatus status) {
        return bookingService.updateBookingStatus(id, status);
    }

    // ===========================================
    // APPROVE BOOKING
    // ===========================================

    @PutMapping("/{id}/approve")
    public Booking approveBooking(@PathVariable Long id, @RequestBody ApproveBookingRequest request) {
        return bookingService.approveBooking(id, request);
    }

    // ===========================================
    // ADMIN: UPDATE PAYMENT STATUS
    // ===========================================

    @PutMapping("/{id}/payment-status")
    public Booking updatePaymentStatus(@PathVariable Long id, @RequestParam PaymentStatus status) {
        return bookingService.updatePaymentStatus(id, status);
    }

    // ===========================================
    // DELETE BOOKING
    // ===========================================

    @DeleteMapping("/{id}")
    public void deleteBooking(@PathVariable Long id) {
        bookingService.deleteBooking(id);
    }
}
