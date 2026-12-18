package com.vishwasresort.vishwas_resort_backend.dto;

public record BookingSummaryResponse(
        Double totalAmount,
        int totalGuests,
        Double ratePerPersonApplied,
        String pricingTierMessage,
        String guestName,
        String email,
        String phone,
        String avatarUrl,
        String stayDurationText,
        int nightsCount,
        int adultsCount,
        int childrenCount,
        boolean isWeekend,
        String statusText,
        String statusDescription,
        int vegGuests,
        int nonVegGuests,
        int jainGuests,
        String vegSelections,
        String nonVegSelections,
        String idType,
        boolean idDocumentUploaded
) {}
