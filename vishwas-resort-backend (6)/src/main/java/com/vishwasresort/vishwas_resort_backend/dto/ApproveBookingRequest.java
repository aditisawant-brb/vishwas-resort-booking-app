package com.vishwasresort.vishwas_resort_backend.dto;

import java.util.List;

public class ApproveBookingRequest {

    private List<Integer> roomIds;

    private String adminRemarks;

    private String confirmedBy;
    private String allocatedRooms;

    public List<Integer> getRoomIds() {
        return roomIds;
    }

    public void setRoomIds(List<Integer> roomIds) {
        this.roomIds = roomIds;
    }

    public String getAdminRemarks() {
        return adminRemarks;
    }

    public void setAdminRemarks(String adminRemarks) {
        this.adminRemarks = adminRemarks;
    }

    public String getConfirmedBy() {
        return confirmedBy;
    }

    public void setConfirmedBy(String confirmedBy) {
        this.confirmedBy = confirmedBy;
    }
    public String getAllocatedRooms() { return allocatedRooms; }
    public void setAllocatedRooms(String allocatedRooms) { this.allocatedRooms = allocatedRooms; }
}
