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

import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import com.vishwasresort.vishwas_resort_backend.entity.Booking;
import com.vishwasresort.vishwas_resort_backend.entity.Room;
import com.vishwasresort.vishwas_resort_backend.entity.RoomMaintenance;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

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
    @GetMapping("/availability")
public List<Map<String, Object>> getRoomAvailability(
        @RequestParam LocalDate checkInDate,
        @RequestParam LocalDate checkOutDate) {

    if (!checkInDate.isBefore(checkOutDate)) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Check-out date must be after check-in date."
        );
    }

    // Get all configured rooms.
    List<Room> rooms = roomRepository.findAll();

    // Collect the room numbers that are unavailable.
    Set<String> unavailableRoomNumbers = new HashSet<>();

    // 1. Check confirmed and checked-in bookings overlapping this stay.
    List<Booking> overlappingBookings =
            bookingRepository.findActiveBookingsOverlappingStay(
                    checkInDate,
                    checkOutDate
            );

    for (Booking booking : overlappingBookings) {
        String allocated = booking.getAllocatedRooms();

        if (allocated != null && !allocated.isBlank()) {
            for (String roomNumber : allocated.split(",")) {
                unavailableRoomNumbers.add(roomNumber.trim());
            }
        }
    }

    // 2. Check maintenance overlapping this stay.
    List<String> roomNumbers = rooms.stream()
            .map(Room::getRoomNumber)
            .toList();

    if (!roomNumbers.isEmpty()) {
        List<RoomMaintenance> overlappingMaintenance =
                roomMaintenanceRepository.findOverlappingMaintenanceForRooms(
                        roomNumbers,
                        checkInDate,
                        checkOutDate
                );

        for (RoomMaintenance maintenance : overlappingMaintenance) {
            unavailableRoomNumbers.add(maintenance.getRoomNumber());
        }
    }

    // 3. Return every room with its availability.
    return rooms.stream()
            .map(room -> Map.<String, Object>of(
                    "roomNumber", room.getRoomNumber(),
                    "available", !unavailableRoomNumbers.contains(
                            room.getRoomNumber()
                    )
            ))
            .toList();
}

    @PutMapping("/{roomNumber}/housekeeping")
    public ResponseEntity<?> updateHousekeeping(@PathVariable String roomNumber, @RequestParam String status) {
        return roomRepository.findByRoomNumber(roomNumber).map(room -> {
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
@Transactional(isolation = Isolation.READ_COMMITTED)
public ResponseEntity<RoomMaintenance> addMaintenance(
        @PathVariable String roomNumber,
        @RequestBody RoomMaintenance maintenance) {

    // Validate maintenance dates.
    if (maintenance.getStartDate() == null
            || maintenance.getEndDate() == null
            || maintenance.getEndDate().isBefore(maintenance.getStartDate())) {

        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid maintenance dates."
        );
    }

    // Lock the room before checking booking conflicts.
    List<Room> lockedRooms =
            roomRepository.findByRoomNumberInOrderByRoomNumberAsc(
                    List.of(roomNumber)
            );

    if (lockedRooms.isEmpty()) {
        throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Room not found."
        );
    }

    // Maintenance end date is inclusive.
    // Convert it to an exclusive checkout boundary.
    LocalDate maintenanceEndExclusive =
            maintenance.getEndDate().plusDays(1);

    // Find confirmed and checked-in bookings overlapping maintenance.
    List<Booking> overlappingBookings =
            bookingRepository.findActiveBookingsOverlappingStay(
                    maintenance.getStartDate(),
                    maintenanceEndExclusive
            );

    for (Booking booking : overlappingBookings) {

        if (booking.getAllocatedRooms() == null) {
            continue;
        }

        boolean roomAlreadyAllocated =
                Arrays.stream(booking.getAllocatedRooms().split(","))
                        .map(String::trim)
                        .anyMatch(room ->
                                room.equalsIgnoreCase(roomNumber)
                        );

        if (roomAlreadyAllocated) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot schedule maintenance. Room "
                            + roomNumber
                            + " is already allocated to booking "
                            + booking.getId() + "."
            );
        }
    }

    // No booking conflict. Save maintenance.
    maintenance.setRoomNumber(roomNumber);

    RoomMaintenance saved =
            roomMaintenanceRepository.save(maintenance);

    return ResponseEntity.ok(saved);
}
}