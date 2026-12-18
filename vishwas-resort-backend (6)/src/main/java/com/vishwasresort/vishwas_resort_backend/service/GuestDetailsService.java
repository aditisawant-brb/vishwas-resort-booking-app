package com.vishwasresort.vishwas_resort_backend.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.vishwasresort.vishwas_resort_backend.entity.User;
import com.vishwasresort.vishwas_resort_backend.repository.UserRepository;

@Service
public class GuestDetailsService {

    private final UserRepository userRepository;
    private final Path uploadDirectory = Path.of("uploads", "identity-documents");

    public GuestDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public String save(Long userId, String title, String firstName, String lastName,
            String country, String phoneCode, String phoneNumber, String idType, MultipartFile idDocument) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found."));
        String normalizedPhone = phoneNumber == null ? "" : phoneNumber.trim();
        if (normalizedPhone.isBlank()) {
            throw new RuntimeException("A mobile number is required.");
        }
        try {
            Files.createDirectories(uploadDirectory);
            String originalName = idDocument.getOriginalFilename() == null ? "document" : idDocument.getOriginalFilename();
            String safeName = originalName.replaceAll("[^a-zA-Z0-9._-]", "_");
            Path file = uploadDirectory.resolve(userId + "-" + UUID.randomUUID() + "-" + safeName);
            idDocument.transferTo(file);
            user.setIdDocumentPath(file.toString());
        } catch (IOException ex) {
            throw new RuntimeException("Could not save identification document.");
        }
        user.setTitle(title);
        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setFullName((firstName + " " + lastName).trim());
        user.setCountry(country);
        user.setPhoneCode(phoneCode);
        user.setPhoneNumber(normalizedPhone);
        user.setPhone(normalizedPhone);
        user.setIdType(idType);
        userRepository.save(user);
        return "bk_sess_" + UUID.randomUUID().toString().replace("-", "");
    }
}
