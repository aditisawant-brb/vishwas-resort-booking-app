package com.vishwasresort.vishwas_resort_backend.dto;

public class LoginResponse {

    private Long id;

    private String fullName;

    private String email;

    private String phone;

    private String token;

    public LoginResponse() {
    }

    public LoginResponse(Long id,
                         String fullName,
                         String email,
                         String phone,
                         String token) {

        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.phone = phone;
        this.token = token;

    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

}
