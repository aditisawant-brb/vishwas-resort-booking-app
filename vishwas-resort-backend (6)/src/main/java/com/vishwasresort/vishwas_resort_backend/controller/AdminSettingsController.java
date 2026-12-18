package com.vishwasresort.vishwas_resort_backend.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;

import com.vishwasresort.vishwas_resort_backend.entity.ResortSettings;
import com.vishwasresort.vishwas_resort_backend.service.ResortSettingsService;

@RestController
@RequestMapping("/api/admin/settings")
public class AdminSettingsController {

    private final ResortSettingsService resortSettingsService;

    public AdminSettingsController(ResortSettingsService resortSettingsService) {
        this.resortSettingsService = resortSettingsService;
    }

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

    @GetMapping
    public ResortSettings getSettings() {
        return resortSettingsService.getSettings();
    }

    @PutMapping
    public ResortSettings updateSettings(@RequestBody ResortSettings settings) {
        return resortSettingsService.updateSettings(settings);
    }

    // Lets the admin dashboard build a WhatsApp/payment message without
    // hardcoding real bank/UPI details in the React source - reads them
    // from the same backend env vars WhatsAppService itself uses
    // (RESORT_UPI_ID, RESORT_BANK_NAME, etc). Admin-only (this whole
    // controller is under /api/admin/, enforced by AuthInterceptor).
    @GetMapping("/payment-details")
    public Map<String, String> getPaymentDetails() {
        return Map.of(
                "upiId", upiId == null ? "" : upiId,
                "bankName", bankName == null ? "" : bankName,
                "accountName", accountName == null ? "" : accountName,
                "accountNumber", accountNumber == null ? "" : accountNumber,
                "ifsc", ifsc == null ? "" : ifsc
        );
    }
}
