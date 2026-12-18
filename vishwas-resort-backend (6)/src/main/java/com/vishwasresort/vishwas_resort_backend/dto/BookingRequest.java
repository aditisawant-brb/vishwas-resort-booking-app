package com.vishwasresort.vishwas_resort_backend.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookingRequest {

    // ===========================================
    // GUEST DETAILS
    // ===========================================

    @NotBlank
    private String fullName;

    @NotBlank
    @Email
    private String email;

    @NotBlank
    private String phone;

    // ===========================================
    // BOOKING TYPE
    // ===========================================

    private String bookingType;

    private Integer families;

    private Integer couples;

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

    private String specialRequests;

    // ===========================================
    // BILL DETAILS
    // ===========================================

    private Double roomCharges;

    private Double foodCharges;

    private Double extraCharges;

    private Double gst;

    private Double totalAmount;





}
