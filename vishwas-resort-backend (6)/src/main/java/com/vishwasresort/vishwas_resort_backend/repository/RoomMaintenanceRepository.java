package com.vishwasresort.vishwas_resort_backend.repository;

import com.vishwasresort.vishwas_resort_backend.entity.RoomMaintenance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RoomMaintenanceRepository extends JpaRepository<RoomMaintenance, Long> {
    List<RoomMaintenance> findByRoomNumber(String roomNumber);
}