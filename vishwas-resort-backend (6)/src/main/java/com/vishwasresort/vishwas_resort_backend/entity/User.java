package com.vishwasresort.vishwas_resort_backend.entity;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // --- Granular Identity Fields (Used by GuestDetailsService) ---
    private String title;
    private String firstName;
    private String lastName;

    @JsonAlias("name")
    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false, unique = true)
    private String email;

    // --- Granular Contact Fields (Used by GuestDetailsService) ---
    private String country;
    private String phoneCode;
    private String phoneNumber;

    @Column(nullable = false)
    private String phone;

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    @Column(nullable = false)
    private String password;

    // --- Identification Document Fields (Used by GuestDetailsService) ---
    private String idType;
    private String idDocumentPath;

    @Column(name = "aadhaar_number")
    private String aadhaarNumber;

    @Column(length = 1000)
    private String address;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // --- LIFECYCLE HOOKS ---
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        sanitizeFields();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
        sanitizeFields();
    }

    // Ensures optional text inputs save as NULL instead of empty strings
    private void sanitizeFields() {
        if (this.aadhaarNumber != null && this.aadhaarNumber.trim().isEmpty()) {
            this.aadhaarNumber = null;
        }
        if (this.address != null && this.address.trim().isEmpty()) {
            this.address = null;
        }
    }

    // Custom setter retained to apply formatting logic immediately upon assignment
    public void setAadhaarNumber(String aadhaarNumber) {
        this.aadhaarNumber = (aadhaarNumber != null && aadhaarNumber.trim().isEmpty()) ? null : aadhaarNumber;
    }
}