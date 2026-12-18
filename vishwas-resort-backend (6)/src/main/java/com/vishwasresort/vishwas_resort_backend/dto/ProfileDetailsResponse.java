package com.vishwasresort.vishwas_resort_backend.dto;

import com.vishwasresort.vishwas_resort_backend.entity.User;

public record ProfileDetailsResponse(
        String title, String firstName, String lastName, String email,
        String phoneCode, String phoneNumber, String country,
        String aadhaarNumber, String address) {

    public static ProfileDetailsResponse from(User user) {
        String[] name = user.getFullName() == null ? new String[0] : user.getFullName().trim().split("\\s+", 2);
        String firstName = user.getFirstName() != null ? user.getFirstName() : (name.length > 0 ? name[0] : "");
        String lastName = user.getLastName() != null ? user.getLastName() : (name.length > 1 ? name[1] : "");
        return new ProfileDetailsResponse(
                user.getTitle() == null ? "" : user.getTitle(), firstName, lastName, user.getEmail(),
                user.getPhoneCode() == null ? "+91" : user.getPhoneCode(),
                user.getPhoneNumber() == null ? (user.getPhone() == null ? "" : user.getPhone()) : user.getPhoneNumber(),
                user.getCountry() == null ? "in" : user.getCountry() ,
                user.getAadhaarNumber() == null ? "" : user.getAadhaarNumber(), user.getAddress() == null ? "" : user.getAddress());
    }
}
