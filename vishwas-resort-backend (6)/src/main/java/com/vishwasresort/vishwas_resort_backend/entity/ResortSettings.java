package com.vishwasresort.vishwas_resort_backend.entity;

import jakarta.persistence.*;

/** Single-row settings table - the resort's public contact/info card that
 *  the admin can edit. Simple by design: one row, no history, no versioning. */
@Entity
public class ResortSettings {

    @Id
    private Long id = 1L;

    private String resortName;
    private String tagline;
    private String phone;
    private String email;
    @Column(length = 1000)
    private String address;
    private String checkInTime;
    private String checkOutTime;
    @Column(length = 2000)
    private String description;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getResortName() { return resortName; }
    public void setResortName(String resortName) { this.resortName = resortName; }

    public String getTagline() { return tagline; }
    public void setTagline(String tagline) { this.tagline = tagline; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getCheckInTime() { return checkInTime; }
    public void setCheckInTime(String checkInTime) { this.checkInTime = checkInTime; }

    public String getCheckOutTime() { return checkOutTime; }
    public void setCheckOutTime(String checkOutTime) { this.checkOutTime = checkOutTime; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    // Inside ResortSettings.java class body:

private Double rateAbove20Pax = 1800.0;   // 20+ pax
private Double rate15to19Pax = 2000.0;    // 15-19 pax
private Double rateBelow15Pax = 1800.0;   // 14 and below

public Double getRateAbove20Pax() { 
    return rateAbove20Pax; 
}
public void setRateAbove20Pax(Double rateAbove20Pax) { 
    this.rateAbove20Pax = rateAbove20Pax; 
}

public Double getRate15to19Pax() { 
    return rate15to19Pax; 
}
public void setRate15to19Pax(Double rate15to19Pax) { 
    this.rate15to19Pax = rate15to19Pax; 
}

public Double getRateBelow15Pax() { 
    return rateBelow15Pax; 
}
public void setRateBelow15Pax(Double rateBelow15Pax) { 
    this.rateBelow15Pax = rateBelow15Pax; 
}
}
