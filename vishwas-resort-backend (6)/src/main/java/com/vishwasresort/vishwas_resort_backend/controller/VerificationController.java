package com.vishwasresort.vishwas_resort_backend.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class VerificationController {
    @PostMapping("/api/v1/verification/send-email-otp")
    public Map<String, Object> sendEmailOtp(@RequestBody Map<String, String> request) {
        if (request.get("email") == null || request.get("email").isBlank()) throw new RuntimeException("Email is required.");
        return Map.of("success", true, "message", "Email verification requested.");
    }

    @PostMapping("/api/v1/verification/send-sms-otp")
    public Map<String, Object> sendSmsOtp(@RequestBody Map<String, String> request) {
        if (request.get("phoneCode") == null || request.get("phoneNumber") == null || request.get("phoneNumber").isBlank()) {
            throw new RuntimeException("Phone code and phone number are required.");
        }
        return Map.of("success", true, "message", "SMS verification requested.");
    }
}
