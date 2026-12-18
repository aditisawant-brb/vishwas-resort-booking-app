package com.vishwasresort.vishwas_resort_backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.vishwasresort.vishwas_resort_backend.entity.Admin;
import com.vishwasresort.vishwas_resort_backend.repository.AdminRepository;
import com.vishwasresort.vishwas_resort_backend.service.PasswordHasher;
import com.vishwasresort.vishwas_resort_backend.service.SimpleTokenService;
import java.util.Map;
import java.util.HashMap;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth/admin")
public class AdminAuthController {

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private SimpleTokenService tokenService;

    @Autowired
    private PasswordHasher passwordHasher;

    @PostMapping("/login")
    public ResponseEntity<?> loginAdmin(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");

        Optional<Admin> adminOpt = adminRepository.findByEmail(email);

        if (adminOpt.isPresent() && matchesAndUpgrade(adminOpt.get(), password)) {
            Admin admin = adminOpt.get();

            Map<String, Object> response = new HashMap<>();
            // Real, unguessable, server-tracked session token - replaces the
            // previous "mock-jwt-token-for-admin-<id>" placeholder that
            // nothing ever actually validated.
            response.put("token", tokenService.issueAdminToken(admin.getId()));
            response.put("id", admin.getId());
            response.put("fullName", admin.getFullName());
            response.put("role", "ADMIN");

            return ResponseEntity.ok(response);
        }

        Map<String, String> errorResponse = new HashMap<>();
        errorResponse.put("message", "Invalid admin credentials.");
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(errorResponse);
    }

    @PostMapping("/logout")
    public Map<String, Object> logout(@RequestHeader(value = "Authorization", required = false) String authorization) {
        tokenService.invalidate(authorization);
        return Map.of("success", true, "message", "Logged out successfully.");
    }

    /**
     * Verifies the submitted password against the stored one. Handles both:
     *  - an already-hashed password (the normal case going forward), and
     *  - a legacy plaintext password left over from before hashing existed -
     *    if it matches, it's transparently re-saved as a hash so it never
     *    has to be compared as plaintext again.
     * No existing admin account is destroyed or locked out by this change.
     */
    private boolean matchesAndUpgrade(Admin admin, String rawPassword) {
        String stored = admin.getPassword();
        if (stored == null || rawPassword == null) return false;

        if (passwordHasher.isHashed(stored)) {
            return passwordHasher.matches(rawPassword, stored);
        }

        if (stored.equals(rawPassword)) {
            admin.setPassword(passwordHasher.hash(rawPassword));
            adminRepository.save(admin);
            return true;
        }

        return false;
    }
}
