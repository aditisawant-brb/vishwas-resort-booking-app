package com.vishwasresort.vishwas_resort_backend.service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.vishwasresort.vishwas_resort_backend.entity.Booking;
import com.vishwasresort.vishwas_resort_backend.entity.ResortSettings;
import com.vishwasresort.vishwas_resort_backend.util.PricingCalculator;

/**
 * Sends the post-confirmation payment-instructions message over WhatsApp
 * using the official Meta WhatsApp Business Cloud API
 * (https://developers.facebook.com/docs/whatsapp/cloud-api).
 *
 * Controlled entirely by the WHATSAPP_ENABLED environment variable. When
 * disabled (the default - no real credentials are invented here), this
 * service just logs what it would have sent and returns normally. It never
 * throws - a WhatsApp failure must never roll back a booking confirmation
 * that already succeeded (see BookingService.approveBooking).
 */
@Service
public class WhatsAppService {

    private static final Logger log = LoggerFactory.getLogger(WhatsAppService.class);

    private final ResortSettingsService resortSettingsService;

    @Value("${whatsapp.enabled:false}")
    private boolean enabled;

    @Value("${whatsapp.access-token:}")
    private String accessToken;

    @Value("${whatsapp.phone-number-id:}")
    private String phoneNumberId;

    @Value("${resort.payment.upi-id:}")
    private String upiId;

    @Value("${resort.payment.bank-name:}")
    private String bankName;

    @Value("${resort.payment.account-name:}")
    private String accountName;

    @Value("${resort.payment.account-number:}")
    private String accountNumber;

    @Value("${resort.payment.ifsc:}")
    private String ifsc;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    // Constructor injection for ResortSettingsService
    public WhatsAppService(ResortSettingsService resortSettingsService) {
        this.resortSettingsService = resortSettingsService;
    }

    /**
     * Sends the payment-instructions message for a just-confirmed booking.
     * Returns true if the message was sent (or WhatsApp is disabled and this
     * was a deliberate no-op in a non-production environment), false if a
     * real send was attempted and failed. Never throws.
     */
    public boolean sendPaymentInstructions(Booking booking) {
        String to = normalizePhoneNumber(booking.getPhone());

        if (!enabled) {
            log.info("[WhatsApp] Disabled (WHATSAPP_ENABLED=false) - skipping payment notification for booking #{}. " +
                    "Would have messaged {}.", booking.getId(), maskPhone(to));
            return true;
        }

        if (accessToken == null || accessToken.isBlank() || phoneNumberId == null || phoneNumberId.isBlank()) {
            log.warn("[WhatsApp] Enabled but WHATSAPP_ACCESS_TOKEN or WHATSAPP_PHONE_NUMBER_ID is not configured - " +
                    "skipping payment notification for booking #{}.", booking.getId());
            return false;
        }

        if (to == null) {
            log.warn("[WhatsApp] Booking #{} has no usable phone number - skipping payment notification.", booking.getId());
            return false;
        }

        String message = buildMessage(booking);

        try {
            String payload = """
                    {
                      "messaging_product": "whatsapp",
                      "to": "%s",
                      "type": "text",
                      "text": { "preview_url": false, "body": %s }
                    }
                    """.formatted(to, jsonString(message));

            HttpRequest httpRequest = HttpRequest.newBuilder()
                    .uri(URI.create("https://graph.facebook.com/v20.0/" + phoneNumberId + "/messages"))
                    .header("Authorization", "Bearer " + accessToken)
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(15))
                    .POST(HttpRequest.BodyPublishers.ofString(payload))
                    .build();

            HttpResponse<String> response = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                log.info("[WhatsApp] Payment notification sent for booking #{}.", booking.getId());
                return true;
            }

            log.warn("[WhatsApp] Failed to send payment notification for booking #{}. Status={}, body={}",
                    booking.getId(), response.statusCode(), response.body());
            return false;

        } catch (Exception e) {
            // Deliberately broad: a WhatsApp failure must never propagate up
            // and roll back the booking confirmation that already saved.
            log.warn("[WhatsApp] Error sending payment notification for booking #{}: {}", booking.getId(), e.getMessage());
            return false;
        }
    }

    private String buildMessage(Booking booking) {
        String guestName = valueOr(booking.getFullName(), "Guest");
        String checkIn = booking.getCheckInDate() == null ? "-" : booking.getCheckInDate().toString();
        String checkOut = booking.getCheckOutDate() == null ? "-" : booking.getCheckOutDate().toString();
        int adults = booking.getAdults() == null ? 0 : booking.getAdults();
        int children = booking.getChildren() == null ? 0 : booking.getChildren();
        int totalPax = booking.getTotalGuests() != null ? booking.getTotalGuests() : (adults + children);

        // Pricing was already computed and stored on the booking at submit
        // time (BookingService.submitBooking) - reuse those stored values
        // here rather than recalculating, so the amount a guest was shown
        // (and the tier text) never drifts from what this message says,
        // even if the resort's rates get changed in Settings afterwards.
        double ratePerPerson;
        double totalAmount;
        String allocationMessage;

        if (booking.getTotalAmount() != null && booking.getRatePerPersonApplied() != null) {
            ratePerPerson = booking.getRatePerPersonApplied();
            totalAmount = booking.getTotalAmount();
            allocationMessage = valueOr(booking.getPricingTierMessage(), "");
        } else {
            // Fallback for older bookings submitted before pricing was
            // stored on the entity - compute against current rates.
            ResortSettings settings = resortSettingsService.getSettings();
            int nights = booking.getNights() != null && booking.getNights() > 0 ? booking.getNights() : 1;
            PricingCalculator.PricingResult pricing = PricingCalculator.calculate(
                    totalPax, nights,
                    settings.getRateAbove20Pax(), settings.getRate15to19Pax(), settings.getRateBelow15Pax());
            ratePerPerson = pricing.ratePerPerson;
            totalAmount = pricing.total;
            allocationMessage = pricing.allocationMessage;
        }

        return """
                Hello %s,

                Your booking at Vishwas Resort has been confirmed.

                Booking #%s

                Check-in:
                %s

                Check-out:
                %s

                Guests:
                %d adults, %d children (%d total pax)

                Rate per Person:
                ₹%.2f

                Total Amount:
                ₹%.2f

                Villa Allotment:
                %s

                Please complete your payment using the details below:

                UPI ID:
                %s

                Bank Name:
                %s

                Account Name:
                %s

                Account Number:
                %s

                IFSC:
                %s

                After completing the payment, please send your payment screenshot to Vishwas Resort.

                Thank you,
                Vishwas Resort"""
                .formatted(guestName, booking.getId(), checkIn, checkOut, adults, children, totalPax,
                        ratePerPerson, totalAmount, allocationMessage,
                        valueOr(upiId, "(not configured)"), valueOr(bankName, "(not configured)"),
                        valueOr(accountName, "(not configured)"), valueOr(accountNumber, "(not configured)"),
                        valueOr(ifsc, "(not configured)"));
    }

    /** Very small, dependency-free normalizer: keeps digits only, assumes India (+91) if no country code is present. */
    private String normalizePhoneNumber(String rawPhone) {
        if (rawPhone == null || rawPhone.isBlank()) return null;
        String digits = rawPhone.replaceAll("[^0-9]", "");
        if (digits.isEmpty()) return null;
        if (digits.length() == 10) return "91" + digits;
        return digits;
    }

    private String maskPhone(String phone) {
        if (phone == null || phone.length() < 4) return "****";
        return "****" + phone.substring(phone.length() - 4);
    }

    private String valueOr(String value, String fallback) {
        return (value == null || value.isBlank()) ? fallback : value;
    }

    /** Minimal JSON string escaping - avoids pulling in a JSON library for one field. */
    private String jsonString(String value) {
        String escaped = value.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n");
        return "\"" + escaped + "\"";
    }
}
