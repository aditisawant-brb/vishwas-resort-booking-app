package com.vishwasresort.vishwas_resort_backend.dto;


public class RoomStatusDTO {
    private String roomNumber;
    private String roomType;
    private String housekeepingStatus;
    private boolean isOccupied;
    private String currentGuestName;
    private Long activeBookingId;
    private String checkOutDate;

    // Constructors
    public RoomStatusDTO() {}

    // Getters and Setters
    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public String getRoomType() { return roomType; }
    public void setRoomType(String roomType) { this.roomType = roomType; }

    public String getHousekeepingStatus() { return housekeepingStatus; }
    public void setHousekeepingStatus(String housekeepingStatus) { this.housekeepingStatus = housekeepingStatus; }

    public boolean isOccupied() { return isOccupied; }
    public void setOccupied(boolean occupied) { isOccupied = occupied; }

    public String getCurrentGuestName() { return currentGuestName; }
    public void setCurrentGuestName(String currentGuestName) { this.currentGuestName = currentGuestName; }

    public Long getActiveBookingId() { return activeBookingId; }
    public void setActiveBookingId(Long activeBookingId) { this.activeBookingId = activeBookingId; }

    public String getCheckOutDate() { return checkOutDate; }
    public void setCheckOutDate(String checkOutDate) { this.checkOutDate = checkOutDate; }
}