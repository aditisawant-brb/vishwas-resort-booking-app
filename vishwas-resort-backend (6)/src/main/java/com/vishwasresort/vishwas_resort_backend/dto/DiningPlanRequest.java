package com.vishwasresort.vishwas_resort_backend.dto;

import java.util.List;

public class DiningPlanRequest {
    private Long bookingId;
    private String vegPackage;
    private String nonVegPackage;
    private List<String> vegSelections;
    private List<String> nonVegSelections;
    private boolean jain;
    private Integer vegCount;
    private Integer nonVegCount;
    private Integer jainCount;
    private String specialRequests;

    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
    public String getVegPackage() { return vegPackage; }
    public void setVegPackage(String vegPackage) { this.vegPackage = vegPackage; }
    public String getNonVegPackage() { return nonVegPackage; }
    public void setNonVegPackage(String nonVegPackage) { this.nonVegPackage = nonVegPackage; }
    public List<String> getVegSelections() { return vegSelections; }
    public void setVegSelections(List<String> vegSelections) { this.vegSelections = vegSelections; }
    public List<String> getNonVegSelections() { return nonVegSelections; }
    public void setNonVegSelections(List<String> nonVegSelections) { this.nonVegSelections = nonVegSelections; }
    public boolean isJain() { return jain; }
    public void setJain(boolean jain) { this.jain = jain; }
    public Integer getVegCount() { return vegCount; }
    public void setVegCount(Integer vegCount) { this.vegCount = vegCount; }
    public Integer getNonVegCount() { return nonVegCount; }
    public void setNonVegCount(Integer nonVegCount) { this.nonVegCount = nonVegCount; }
    public Integer getJainCount() { return jainCount; }
    public void setJainCount(Integer jainCount) { this.jainCount = jainCount; }
    public String getSpecialRequests() { return specialRequests; }
    public void setSpecialRequests(String specialRequests) { this.specialRequests = specialRequests; }
}
