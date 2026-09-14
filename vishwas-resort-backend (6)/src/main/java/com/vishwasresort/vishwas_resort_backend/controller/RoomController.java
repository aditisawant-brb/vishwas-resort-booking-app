package com.vishwasresort.vishwas_resort_backend.controller;

import com.vishwasresort.vishwas_resort_backend.dto.RoomStatusDTO;
import com.vishwasresort.vishwas_resort_backend.entity.Room;
import com.vishwasresort.vishwas_resort_backend.entity.Booking;
import com.vishwasresort.vishwas_resort_backend.entity.RoomMaintenance;
import com.vishwasresort.vishwas_resort_backend.repository.RoomRepository;
import com.vishwasresort.vishwas_resort_backend.repository.BookingRepository;
import com.vishwasresort.vishwas_resort_backend.repository.RoomMaintenanceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private RoomMaintenanceRepository roomMaintenanceRepository;

    @GetMapping
    public ResponseEntity<List<RoomStatusDTO>> getRoomsLiveStatus() {
        List<Room> rooms = roomRepository.findAll();
        List<Booking> allBookings = bookingRepository.findAll();
        LocalDate today = LocalDate.now();

        List<RoomStatusDTO> liveStatusList = rooms.stream().map(room -> {
            RoomStatusDTO dto = new RoomStatusDTO();
            dto.setRoomNumber(room.getRoomNumber());
            dto.setRoomType(room.getRoomType());
            dto.setHousekeepingStatus(room.getHousekeepingStatus());
            dto.setOccupied(false);

            for (Booking b : allBookings) {
                // Convert status to String safely to avoid Enum mismatches
                String statusStr = String.valueOf(b.getStatus());
                
                if (b.getAllocatedRooms() != null && !b.getAllocatedRooms().trim().isEmpty() &&
                    ("CONFIRMED".equalsIgnoreCase(statusStr) || "CHECKED_IN".equalsIgnoreCase(statusStr))) {
                    
                    try {
                        // The dates are already LocalDate objects, no need to parse them!
                        LocalDate checkIn = b.getCheckInDate();
                        LocalDate checkOut = b.getCheckOutDate();

                        // Ensure dates aren't null before comparing
                        if (checkIn != null && checkOut != null) {
                            // Business rule: both the check-in date AND the check-out date count
                            // as occupied. A room only becomes available again the day AFTER
                            // checkout (e.g. check-in 2nd / check-out 3rd -> occupied on 2nd and 3rd).
                            if (!today.isBefore(checkIn) && !today.isAfter(checkOut)) {
                                List<String> allocatedList = Arrays.stream(b.getAllocatedRooms().split(","))
                                        .map(String::trim)
                                        .collect(Collectors.toList());

                                if (allocatedList.stream().anyMatch(r -> r.equalsIgnoreCase(room.getRoomNumber()))) {
                                    dto.setOccupied(true);
                                    dto.setCurrentGuestName(b.getFullName());
                                    dto.setActiveBookingId(b.getId());
                                    // Convert LocalDate back to String for the DTO
                                    dto.setCheckOutDate(checkOut.toString());
                                    break;
                                }
                            }
                        }
                    } catch (Exception e) {
                        // Keep mapping robust against unexpected data issues
                    }
                }
            }
            return dto;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(liveStatusList);
    }

    @PutMapping("/{roomNumber}/housekeeping")
    public ResponseEntity<?> updateHousekeeping(@PathVariable String roomNumber, @RequestParam String status) {
        return roomRepository.findById(roomNumber).map(room -> {
            room.setHousekeepingStatus(status.toUpperCase());
            roomRepository.save(room);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/maintenance")
    public ResponseEntity<List<RoomMaintenance>> getAllMaintenance() {
        List<RoomMaintenance> list = roomMaintenanceRepository.findAll();
        return ResponseEntity.ok(list);
    }

    @PostMapping("/{roomNumber}/maintenance")
    public ResponseEntity<RoomMaintenance> addMaintenance(
            @PathVariable String roomNumber, 
            @RequestBody RoomMaintenance maintenance) {
        maintenance.setRoomNumber(roomNumber);
        RoomMaintenance saved = roomMaintenanceRepository.save(maintenance);
        return ResponseEntity.ok(saved);
    }
}