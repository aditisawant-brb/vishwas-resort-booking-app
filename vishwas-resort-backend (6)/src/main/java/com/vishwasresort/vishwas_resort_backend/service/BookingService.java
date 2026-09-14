package com.vishwasresort.vishwas_resort_backend.service;

import java.util.List;
import java.util.Optional;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.vishwasresort.vishwas_resort_backend.dto.BookingRequest;
import com.vishwasresort.vishwas_resort_backend.entity.Booking;
import com.vishwasresort.vishwas_resort_backend.entity.BookingStatus;
import com.vishwasresort.vishwas_resort_backend.entity.PaymentStatus;
import com.vishwasresort.vishwas_resort_backend.entity.ResortSettings;
import com.vishwasresort.vishwas_resort_backend.repository.BookingRepository;
import com.vishwasresort.vishwas_resort_backend.util.PricingCalculator;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import com.vishwasresort.vishwas_resort_backend.dto.ApproveBookingRequest;
import com.vishwasresort.vishwas_resort_backend.dto.TripDetailsRequest;
import com.vishwasresort.vishwas_resort_backend.dto.DiningPlanRequest;
import com.vishwasresort.vishwas_resort_backend.entity.User;
import java.util.stream.Collectors;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final WhatsAppService whatsAppService;
    private final ResortSettingsService resortSettingsService;

    public BookingService(BookingRepository bookingRepository, WhatsAppService whatsAppService,
            ResortSettingsService resortSettingsService) {
        this.bookingRepository = bookingRepository;
        this.whatsAppService = whatsAppService;
        this.resortSettingsService = resortSettingsService;
    }

    // ===========================================
    // CREATE BOOKING
    // ===========================================

    public Booking saveBooking(BookingRequest request) {

        Booking booking = new Booking();

        // Guest Details
        booking.setFullName(request.getFullName());
        booking.setEmail(request.getEmail());
        booking.setPhone(request.getPhone());

        // Booking Type
        booking.setBookingType(request.getBookingType());
        booking.setFamilies(request.getFamilies());
        booking.setCouples(request.getCouples());

        // Stay Details
        booking.setCheckInDate(request.getCheckInDate());
        booking.setCheckOutDate(request.getCheckOutDate());
        booking.setNights(request.getNights());

        // Occupancy
        booking.setAdults(request.getAdults());
        booking.setChildren(request.getChildren());
        booking.setTotalGuests(request.getTotalGuests());

        // Room Details
        booking.setRequiredRooms(request.getRequiredRooms());
        booking.setRoomPrice(request.getRoomPrice());
        booking.setTotalRoomCost(request.getTotalRoomCost());

        // Food Details
        booking.setVegGuests(request.getVegGuests());
        booking.setNonVegGuests(request.getNonVegGuests());
        booking.setJainGuests(request.getJainGuests());
        booking.setSpecialRequests(request.getSpecialRequests());

        // Billing
        booking.setRoomCharges(request.getRoomCharges());
        booking.setFoodCharges(request.getFoodCharges());
        booking.setExtraCharges(request.getExtraCharges());
        booking.setGst(request.getGst());
        booking.setTotalAmount(request.getTotalAmount());

        booking.setStatus(BookingStatus.PENDING);

        return bookingRepository.save(booking);
    }

    public Booking saveTripDetails(TripDetailsRequest request, User user) {
        Booking booking;
        if (request.getBookingId() == null) {
            booking = new Booking();
        } else {
            booking = bookingRepository.findById(request.getBookingId())
                    .orElseThrow(() -> new RuntimeException("Booking not found"));
            if (booking.getUser() != null && !booking.getUser().getId().equals(user.getId())) {
                throw new RuntimeException("You cannot edit this booking.");
            }
        }
        booking.setFullName(user.getFullName());
        booking.setEmail(user.getEmail());
        booking.setPhone(user.getPhoneNumber() == null ? user.getPhone() : user.getPhoneNumber());
        booking.setIdType(user.getIdType());
        booking.setIdDocumentPath(user.getIdDocumentPath());
        booking.setUser(user);
        booking.setCheckInDate(request.getCheckInDate());
        booking.setCheckOutDate(request.getCheckOutDate());
        booking.setAdults(request.getAdults());
        booking.setChildren(request.getChildren());
        booking.setTotalGuests(request.getTotalGuests());
        booking.setBookingType(request.getBookingType());
        booking.setFamilies(request.getFamilies());
        booking.setCouples(request.getCouples());
        booking.setGroupLayout(request.getGroupLayout());
        if (request.getCheckInDate() != null && request.getCheckOutDate() != null) {
            booking.setNights((int) ChronoUnit.DAYS.between(request.getCheckInDate(), request.getCheckOutDate()));
        }
        booking.setStatus(BookingStatus.PENDING);
        return bookingRepository.save(booking);
    }

    public Booking saveDiningPlan(DiningPlanRequest request, Long userId) {
        if (request.getBookingId() == null) throw new RuntimeException("Booking id is required.");
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        if (booking.getUser() == null || !booking.getUser().getId().equals(userId)) {
            throw new RuntimeException("You cannot edit this booking.");
        }
        booking.setVegPackage(request.getVegPackage());
        booking.setNonVegPackage(request.getNonVegPackage());
        booking.setVegSelections(join(request.getVegSelections()));
        booking.setNonVegSelections(join(request.getNonVegSelections()));
        booking.setJain(request.isJain());
        booking.setVegGuests(value(request.getVegCount()));
        booking.setNonVegGuests(value(request.getNonVegCount()));
        booking.setJainGuests(value(request.getJainCount()));
        booking.setSpecialRequests(request.getSpecialRequests());
        return bookingRepository.save(booking);
    }

        private List<String> splitSelections(String stored) {
        if (stored == null || stored.isBlank()) return List.of();
        return Arrays.stream(stored.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toList());
    }

    private String join(List<String> values) {
        return values == null ? "" : values.stream().collect(Collectors.joining(","));
    }

    // ===========================================
    // SUBMIT BOOKING (Locks in calculated pricing & sets status to PENDING)
    // ===========================================

    public Booking submitBooking(Long bookingId, Long userId, BookingRequest request) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found with ID: " + bookingId));

        if (booking.getUser() == null || !booking.getUser().getId().equals(userId)) {
            throw new RuntimeException("You cannot submit this booking.");
        }

        // Pricing is computed HERE, server-side, from data already on the
        // booking (set during the earlier trip-details step) - never from
        // whatever the client sends in the request body. A guest's browser
        // is not a trusted source for their own bill.
        int pax = booking.getTotalGuests() != null ? booking.getTotalGuests()
                : (value(booking.getAdults()) + value(booking.getChildren()));
        int nights = booking.getNights() != null && booking.getNights() > 0 ? booking.getNights() : 1;

        ResortSettings settings = resortSettingsService.getSettings();
        PricingCalculator.PricingResult pricing = PricingCalculator.calculate(
                pax, nights,
                settings.getRateAbove20Pax(), settings.getRate15to19Pax(), settings.getRateBelow15Pax());

        booking.setTotalGuests(pax);
        booking.setNights(nights);
        booking.setTotalAmount(pricing.total);
        booking.setRatePerPersonApplied(pricing.ratePerPerson);
        booking.setPricingTierMessage(pricing.allocationMessage);

        // GST/extra charges are NOT auto-derived (no confirmed GST rate was
        // specified) - if the resort wants tax added automatically later,
        // that's a rate to add to PricingCalculator, not something to
        // accept blindly from the client. Admin can still set these
        // manually on a booking if needed.

        booking.setStatus(BookingStatus.PENDING);
        return bookingRepository.save(booking);
    }

    // ===========================================
    // GET ALL BOOKINGS
    // ===========================================

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public List<Booking> getBookingsForUser(Long userId) {
        return bookingRepository.findByUserIdOrderByUpdatedAtDesc(userId);
    }

    // ===========================================
    // ADMIN DASHBOARD
    // ===========================================

    public List<Booking> getPendingBookings() {
        return bookingRepository.findPendingBookings();
    }

    public List<Booking> getUpcomingBookings() {
        return bookingRepository.findUpcomingConfirmedBookings();
    }

    public Map<String, Object> getKitchenPreferencesSummary() {
        List<Booking> bookings = bookingRepository.findBookingsForKitchenPlanning();

        int totalVeg = 0;
        int totalNonVeg = 0;
        int totalJain = 0;

        for (Booking booking : bookings) {
            totalVeg += value(booking.getVegGuests());
            totalNonVeg += value(booking.getNonVegGuests());
            totalJain += value(booking.getJainGuests());
        }

        List<Map<String, Object>> breakdown = new ArrayList<>();
        for (Booking booking : bookings) {
            breakdown.add(Map.ofEntries(
                    Map.entry("bookingId", booking.getId()),
                    Map.entry("fullName", booking.getFullName() == null ? "" : booking.getFullName()),
                    Map.entry("checkInDate", booking.getCheckInDate() == null ? "" : booking.getCheckInDate().toString()),
                    Map.entry("checkOutDate", booking.getCheckOutDate() == null ? "" : booking.getCheckOutDate().toString()),
                    Map.entry("vegGuests", value(booking.getVegGuests())),
                    Map.entry("nonVegGuests", value(booking.getNonVegGuests())),
                    Map.entry("jainGuests", value(booking.getJainGuests())),
                    Map.entry("vegPackage", booking.getVegPackage() == null ? "" : booking.getVegPackage()),
                    Map.entry("nonVegPackage", booking.getNonVegPackage() == null ? "" : booking.getNonVegPackage()),
                    Map.entry("jain", booking.isJain()),
                    // The actual dishes the guest picked (e.g. "Breakfast: Poha"),
                    // so the kitchen page can show what to prepare, not just headcounts.
                    Map.entry("vegSelections", splitSelections(booking.getVegSelections())),
                    Map.entry("nonVegSelections", splitSelections(booking.getNonVegSelections())),
                    Map.entry("specialRequests", booking.getSpecialRequests() == null ? "" : booking.getSpecialRequests())
            ));
        }

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalBookings", bookings.size());
        summary.put("totalVegGuests", totalVeg);
        summary.put("totalNonVegGuests", totalNonVeg);
        summary.put("totalJainGuests", totalJain);
        summary.put("bookings", breakdown);
        return summary;
    }

    private int value(Integer value) {
        return value == null ? 0 : value;
    }

    // ===========================================
    // GET BOOKING BY ID
    // ===========================================

    public Optional<Booking> getBookingById(Long id) {
        return bookingRepository.findById(id);
    }

    public Optional<Booking> getCurrentBooking(Long userId) {
        return bookingRepository.findTopByUserIdOrderByUpdatedAtDesc(userId);
    }

    // ===========================================
    // PUBLIC AVAILABILITY SNAPSHOT (no guest PII)
    // ===========================================

    public List<Map<String, Object>> getAvailabilitySnapshot() {
        List<String> occupyingStatuses = List.of("PENDING", "CONFIRMED", "CHECKED_IN", "CHECKED_OUT");
        List<Booking> bookings = bookingRepository.findAll();
        List<Map<String, Object>> snapshot = new ArrayList<>();
        for (Booking booking : bookings) {
            if (!occupyingStatuses.contains(String.valueOf(booking.getStatus()))) continue;
            if (booking.getCheckInDate() == null || booking.getCheckOutDate() == null) continue;
            Map<String, Object> entry = new HashMap<>();
            entry.put("id", booking.getId());
            entry.put("checkInDate", booking.getCheckInDate().toString());
            entry.put("checkOutDate", booking.getCheckOutDate().toString());
            entry.put("status", String.valueOf(booking.getStatus()));
            entry.put("allocatedRooms", booking.getAllocatedRooms() == null ? "" : booking.getAllocatedRooms());
            entry.put("requiredRooms", booking.getRequiredRooms() == null ? 1 : booking.getRequiredRooms());
            snapshot.add(entry);
        }
        return snapshot;
    }

    // ===========================================
    // UPDATE BOOKING STATUS
    // ===========================================

    public Booking updateBookingStatus(Long id, BookingStatus status) {

        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        // Capture this BEFORE overwriting status - needed to detect a real
        // PENDING -> CONFIRMED transition below (e.g. if this generic
        // endpoint is ever used to confirm a booking instead of /approve).
        boolean wasPending = booking.getStatus() == BookingStatus.PENDING;

        // Only the status field changes here - every other field on the
        // loaded entity (including vegGuests/nonVegGuests/jainGuests,
        // vegPackage/nonVegPackage, specialRequests) is preserved as-is
        // because we're mutating the managed entity, not replacing it.
        booking.setStatus(status);

        booking = bookingRepository.save(booking);

        if (status == BookingStatus.CONFIRMED) {
            booking = handleBookingConfirmed(booking, wasPending);
        }

        return booking;
    }
    // ===========================================
// APPROVE BOOKING
// ===========================================

public Booking approveBooking(

        Long id,

        ApproveBookingRequest request

) {

    Booking booking = bookingRepository.findById(id)

            .orElseThrow(() ->

                    new RuntimeException("Booking not found")

            );

    boolean wasPending = booking.getStatus() == BookingStatus.PENDING;

    String allocatedRooms = request.getAllocatedRooms() == null ? "" : request.getAllocatedRooms().trim();
    if (allocatedRooms.isEmpty() && request.getRoomIds() != null) {
        allocatedRooms = request.getRoomIds().stream().map(String::valueOf)
                .collect(Collectors.joining(","));
    }

    booking.setAllocatedRooms(allocatedRooms);

    booking.setAdminRemarks(request.getAdminRemarks());

    booking.setConfirmedBy(request.getConfirmedBy());

    booking.setConfirmedAt(LocalDateTime.now());

    booking.setStatus(BookingStatus.CONFIRMED);

    booking = bookingRepository.save(booking);

    return handleBookingConfirmed(booking, wasPending);

}

    // ===========================================
    // BOOKING CONFIRMED SIDE EFFECTS (payment status + WhatsApp)
    // ===========================================

    // Runs only on a genuine PENDING -> CONFIRMED transition (the admin
    // having just checked availability), never on repeat saves of an
    // already-confirmed booking. This is what makes both the payment
    // status kick-off and the WhatsApp send idempotent/duplicate-safe.
    private Booking handleBookingConfirmed(Booking booking, boolean wasPending) {
        if (!wasPending) {
            return booking;
        }

        boolean changed = false;

        if (booking.getPaymentStatus() == null) {
            booking.setPaymentStatus(PaymentStatus.PENDING);
            changed = true;
        }

        if (!booking.isPaymentNotificationSent()) {
            // WhatsAppService never throws - a WhatsApp failure must never
            // roll back a booking confirmation that already saved.
            whatsAppService.sendPaymentInstructions(booking);
            booking.setPaymentNotificationSent(true);
            changed = true;
        }

        return changed ? bookingRepository.save(booking) : booking;
    }

    // ===========================================
    // PAYMENT STATUS (admin-only; never set automatically)
    // ===========================================

    public Booking updatePaymentStatus(Long id, PaymentStatus paymentStatus) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        booking.setPaymentStatus(paymentStatus);
        return bookingRepository.save(booking);
    }

    // ===========================================
    // DELETE BOOKING
    // ===========================================

    public void deleteBooking(Long id) {
        bookingRepository.deleteById(id);
    }

}
