package com.vishwasresort.vishwas_resort_backend.service;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.vishwasresort.vishwas_resort_backend.dto.LoginResponse;
import com.vishwasresort.vishwas_resort_backend.entity.User;
import com.vishwasresort.vishwas_resort_backend.repository.UserRepository;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SimpleTokenService tokenService;

    @Autowired
    private PasswordHasher passwordHasher;

    // ===========================
    // Register User
    // ===========================

    public User register(User user) {

        Optional<User> existingUser = userRepository.findByEmail(user.getEmail());

        if (existingUser.isPresent()) {
            throw new RuntimeException("Email already registered.");
        }

        if (user.getPassword() == null || user.getPassword().isBlank()) {
            throw new RuntimeException("Password is required.");
        }

        // Phone is stored for contact purposes only - it is not unique and
        // is not used to identify or verify the account.
        if (user.getPhone() != null) user.setPhone(user.getPhone().trim());

        user.setPassword(passwordHasher.hash(user.getPassword()));

        return userRepository.save(user);

    }

    // ===========================
    // Login User
    // ===========================

    public LoginResponse login(String email, String password) {

        User user = userRepository.findByEmail(email)

                .orElseThrow(() ->
                        new RuntimeException("User not found."));

        boolean valid;
        if (passwordHasher.isHashed(user.getPassword())) {
            valid = passwordHasher.matches(password, user.getPassword());
        } else {
            // Legacy plaintext password from before hashing was added.
            // Verify against the plaintext value, and if it matches,
            // transparently upgrade it to a hashed value right now so it
            // never has to be compared in plaintext again. No account is
            // ever locked out or destroyed by this migration.
            valid = user.getPassword() != null && user.getPassword().equals(password);
            if (valid) {
                user.setPassword(passwordHasher.hash(password));
                userRepository.save(user);
            }
        }

        if (!valid) {
            throw new RuntimeException("Invalid password.");
        }

        return new LoginResponse(

                user.getId(),

                user.getFullName(),

                user.getEmail(),

                user.getPhone(),

                tokenService.issue(user.getId())

        );

    }

    // ===========================
    // Get User By ID
    // ===========================

    public User getUserById(Long id) {

        return userRepository.findById(id)

                .orElseThrow(() ->
                        new RuntimeException("User not found."));

    }

    // ===========================
    // Update User
    // ===========================

    public User updateUser(Long id, User updatedUser) {

        User user = userRepository.findById(id)

                .orElseThrow(() ->
                        new RuntimeException("User not found."));

        user.setFullName(updatedUser.getFullName());

        user.setEmail(updatedUser.getEmail());

        user.setPhone(updatedUser.getPhone());

        return userRepository.save(user);

    }

}
