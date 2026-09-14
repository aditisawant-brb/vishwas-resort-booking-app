package com.vishwasresort.vishwas_resort_backend.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDate;

@Entity
@Table(name = "room_maintenance")
@Data
public class RoomMaintenance {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String roomNumber;
    private LocalDate startDate;
    private LocalDate endDate;
    private String reason;

    // Getters and Setters...
}