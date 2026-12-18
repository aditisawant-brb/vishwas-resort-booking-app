package com.vishwasresort.vishwas_resort_backend.dto;

import java.time.LocalDate;

public class TripDetailsRequest {
    private Long bookingId;
    private LocalDate checkInDate;
    private LocalDate checkOutDate;
    private Integer adults;
    private Integer children;
    private Integer totalGuests;
    private String bookingType;
    private Integer families;
    private Integer couples;
    private String groupLayout;

    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
    public LocalDate getCheckInDate() { return checkInDate; }
    public void setCheckInDate(LocalDate checkInDate) { this.checkInDate = checkInDate; }
    public LocalDate getCheckOutDate() { return checkOutDate; }
    public void setCheckOutDate(LocalDate checkOutDate) { this.checkOutDate = checkOutDate; }
    public Integer getAdults() { return adults; }
    public void setAdults(Integer adults) { this.adults = adults; }
    public Integer getChildren() { return children; }
    public void setChildren(Integer children) { this.children = children; }
    public Integer getTotalGuests() { return totalGuests; }
    public void setTotalGuests(Integer totalGuests) { this.totalGuests = totalGuests; }
    public String getBookingType() { return bookingType; }
    public void setBookingType(String bookingType) { this.bookingType = bookingType; }
    public Integer getFamilies() { return families; }
    public void setFamilies(Integer families) { this.families = families; }
    public Integer getCouples() { return couples; }
    public void setCouples(Integer couples) { this.couples = couples; }
    public String getGroupLayout() { return groupLayout; }
    public void setGroupLayout(String groupLayout) { this.groupLayout = groupLayout; }
}
