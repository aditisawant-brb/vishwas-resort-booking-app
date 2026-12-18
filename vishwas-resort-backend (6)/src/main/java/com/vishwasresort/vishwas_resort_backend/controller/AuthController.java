package com.vishwasresort.vishwas_resort_backend.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.vishwasresort.vishwas_resort_backend.entity.User;
import com.vishwasresort.vishwas_resort_backend.service.UserService;
import com.vishwasresort.vishwas_resort_backend.dto.LoginResponse;
import com.vishwasresort.vishwas_resort_backend.dto.ForgotPasswordRequest;
import com.vishwasresort.vishwas_resort_backend.service.SimpleTokenService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {


    @Autowired
    private UserService userService;

    @Autowired
    private SimpleTokenService tokenService;

    // ==========================
    // REGISTER
    // ==========================

    @PostMapping("/register")
    public User register(@RequestBody User user) {

        return userService.register(user);

    }

    // ==========================
    // LOGIN
    // ==========================

    @PostMapping("/login")
    public LoginResponse login(@RequestBody Map<String, String> loginRequest) {

    String email = loginRequest.get("email");

    String password = loginRequest.get("password");

    return userService.login(email, password);

}

    /**
     * Lightweight endpoint for the current frontend. It deliberately does not
     * claim whether an email is registered, and no email provider is required.
     * A real reset-token/email flow can replace this later without changing the
     * request or response shape expected by the React form.
     */
    @PostMapping("/forgot-password")
    public Map<String, String> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {

        return Map.of("message", "If an account exists for this email, a reset link will be sent.");
    }

    @PostMapping("/logout")
    public Map<String, Object> logout(@RequestHeader(value = "Authorization", required = false) String authorization) {
        tokenService.invalidate(authorization);
        return Map.of("success", true, "message", "Logged out successfully.");
    }

}
