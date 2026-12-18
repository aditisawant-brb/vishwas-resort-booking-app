package com.vishwasresort.vishwas_resort_backend.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.vishwasresort.vishwas_resort_backend.dto.ProfileDetailsResponse;
import com.vishwasresort.vishwas_resort_backend.service.GuestDetailsService;
import com.vishwasresort.vishwas_resort_backend.service.SimpleTokenService;
import com.vishwasresort.vishwas_resort_backend.service.UserService;

@RestController
public class ProfileController {
    private final SimpleTokenService tokenService;
    private final UserService userService;
    private final GuestDetailsService guestDetailsService;

    public ProfileController(SimpleTokenService tokenService, UserService userService, GuestDetailsService guestDetailsService) {
        this.tokenService = tokenService;
        this.userService = userService;
        this.guestDetailsService = guestDetailsService;
    }

    @GetMapping({"/api/v1/profile/details", "/api/v1/auth/me"})
    public Map<String, Object> details(@RequestHeader(value = "Authorization", required = false) String authorization) {
        Long userId = requireUserId(authorization);
        return Map.of("success", true, "data", ProfileDetailsResponse.from(userService.getUserById(userId)));
    }

    @PostMapping(value = "/api/v1/bookings/initiate-guest-details", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> initiateGuestDetails(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam String title, @RequestParam String firstName, @RequestParam String lastName,
            @RequestParam String country, @RequestParam String phoneCode, @RequestParam String phoneNumber,
            @RequestParam String idType, @RequestParam MultipartFile idDocument) {
        if (idDocument.isEmpty()) throw new RuntimeException("Identification document is required.");
        String bookingSessionId = guestDetailsService.save(requireUserId(authorization), title, firstName, lastName,
                country, phoneCode, phoneNumber, idType, idDocument);
        return Map.of("success", true, "message", "Guest details and identification saved successfully.",
                "bookingSessionId", bookingSessionId, "nextStep", 2);
    }

    private Long requireUserId(String authorization) {
        Long userId = tokenService.userIdFrom(authorization);
        if (userId == null) throw new RuntimeException("Invalid credentials.");
        return userId;
    }
}
