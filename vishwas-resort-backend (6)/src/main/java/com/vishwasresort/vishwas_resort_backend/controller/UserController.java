package com.vishwasresort.vishwas_resort_backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.vishwasresort.vishwas_resort_backend.entity.User;
import com.vishwasresort.vishwas_resort_backend.service.SimpleTokenService;
import com.vishwasresort.vishwas_resort_backend.service.UserService;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private SimpleTokenService tokenService;

    // =============================
    // GET USER BY ID (self or admin only)
    // =============================

    @GetMapping("/{id}")
    public User getUser(@PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        requireSelfOrAdmin(id, authorization);
        return userService.getUserById(id);
    }

    // =============================
    // UPDATE USER (self or admin only)
    // =============================

    @PutMapping("/{id}")
    public User updateUser(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody User user) {
        requireSelfOrAdmin(id, authorization);
        return userService.updateUser(id, user);
    }

    private void requireSelfOrAdmin(Long id, String authorization) {
        if (tokenService.isAdmin(authorization)) return;
        Long callerId = tokenService.userIdFrom(authorization);
        if (callerId == null || !callerId.equals(id)) {
            throw new RuntimeException("You cannot access this profile.");
        }
    }
}
