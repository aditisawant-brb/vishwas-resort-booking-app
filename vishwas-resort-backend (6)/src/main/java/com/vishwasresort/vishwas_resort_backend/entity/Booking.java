package com.vishwasresort.vishwas_resort_backend.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.util.Arrays;

@Entity
@Table(name = "bookings")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Booking {

    // ===========================================
    // PRIMARY KEY & RELATIONSHIPS
    // ===========================================

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Change from Long userId to a full entity relationship
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = true)
    private User user;

    // ===========================================
    // GUEST DETAILS
    // ===========================================

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String phone;

    private String idType;

    @Column(length = 1000)
    private String idDocumentPath;

    // ===========================================
    // BOOKING TYPE
    // ===========================================

    private String bookingType;

    private Integer families;

    private Integer couples;

    @Column(length = 1000)
    private String groupLayout;

    // ===========================================
    // STAY DETAILS
    // ===========================================

    private LocalDate checkInDate;

    private LocalDate checkOutDate;

    private Integer nights;

    // ===========================================
    // OCCUPANCY
    // ===========================================

    private Integer adults;

    private Integer children;

    private Integer totalGuests;

    // ===========================================
    // ROOM DETAILS
    // ===========================================

    private Integer requiredRooms;



    private Double roomPrice;

    private Double totalRoomCost;

    // ===========================================
    // FOOD DETAILS
    // ===========================================

    private Integer vegGuests;

    private Integer nonVegGuests;

    private Integer jainGuests;

    @Column(length = 1000)
    private String specialRequests;

    private String vegPackage;

    private String nonVegPackage;

    @Column(length = 2000)
    private String vegSelections;

    @Column(length = 2000)
    private String nonVegSelections;

    private boolean jain;

    // ===========================================
    // BILLING
    // ===========================================

    private Double roomCharges;

    private Double foodCharges;

    private Double extraCharges;

    private Double gst;

    private Double totalAmount;

    // Rate/tier actually applied when totalAmount was computed (at submit
    // time, server-side - see BookingService.submitBooking). Stored, not
    // recomputed later, so this booking's bill never silently changes if
    // an admin updates the resort's rates afterwards.
    private Double ratePerPersonApplied;

    @Column(length = 500)
    private String pricingTierMessage;

    // ===========================================
    // BOOKING STATUS
    // ===========================================

    @Enumerated(EnumType.STRING)
    private BookingStatus status = BookingStatus.PENDING;

    // ===========================================
    // PAYMENT STATUS
    // ===========================================
    // Null until an admin confirms availability (booking -> CONFIRMED), at
    // which point it becomes PENDING. Only an admin can move it to
    // COMPLETED, after verifying the payment themselves - it is never set
    // automatically.
    @Enumerated(EnumType.STRING)
    private PaymentStatus paymentStatus;

    // Guards against sending the WhatsApp "please pay" message more than
    // once for the same booking (e.g. if the admin re-opens/re-saves an
    // already-confirmed booking). Has a DB-level default so ddl-auto=update
    // can add this NOT NULL column to the existing `bookings` table without
    // hitting the same "no default value" error the `featured` column had.
    @Column(name = "payment_notification_sent", nullable = false, columnDefinition = "boolean default false")
    private boolean paymentNotificationSent = false;

    // ===========================================
    // TIMESTAMPS
    // ===========================================

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private String allocatedRooms;

    @Column(length = 1000)
    private String adminRemarks;

    private LocalDateTime confirmedAt;

    private String confirmedBy;

    private LocalDateTime checkedInAt;

    private LocalDateTime checkedOutAt;

    private Double refundAmount;

    private String rejectionReason;

    @PrePersist
    public void onCreate() {

        createdAt = LocalDateTime.now();

        updatedAt = LocalDateTime.now();

    }

    @PreUpdate
    public void onUpdate() {

        updatedAt = LocalDateTime.now();

    }


}
