package com.vishwasresort.vishwas_resort_backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "rooms")
public class Room {

    @Id
    private String roomNumber;
    private String roomType;
    private String housekeepingStatus;

    public Room() {}

    public Room(String roomNumber, String roomType, String housekeepingStatus) {
        this.roomNumber = roomNumber;
        this.roomType = roomType;
        this.housekeepingStatus = housekeepingStatus;
    }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public String getRoomType() { return roomType; }
    public void setRoomType(String roomType) { this.roomType = roomType; }

    public String getHousekeepingStatus() { return housekeepingStatus; }
    public void setHousekeepingStatus(String housekeepingStatus) { this.housekeepingStatus = housekeepingStatus; }
}