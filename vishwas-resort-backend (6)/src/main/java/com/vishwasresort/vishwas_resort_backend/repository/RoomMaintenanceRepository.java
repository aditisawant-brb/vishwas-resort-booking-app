package com.vishwasresort.vishwas_resort_backend.repository;

import com.vishwasresort.vishwas_resort_backend.entity.RoomMaintenance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.time.LocalDate;
import java.time.LocalDate;
import java.util.Collection;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

@Repository
public interface RoomMaintenanceRepository extends JpaRepository<RoomMaintenance, Long> {
    List<RoomMaintenance> findByRoomNumber(String roomNumber);
    List<RoomMaintenance> findByRoomNumberAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
        String roomNumber,
        LocalDate bookingCheckOut,
        LocalDate bookingCheckIn
);
@Query("""
    SELECT m FROM RoomMaintenance m
    WHERE m.roomNumber IN :roomNumbers
    AND m.startDate < :bookingCheckOut
    AND m.endDate >= :bookingCheckIn
""")
List<RoomMaintenance> findOverlappingMaintenanceForRooms(
        @Param("roomNumbers") Collection<String> roomNumbers,
        @Param("bookingCheckIn") LocalDate bookingCheckIn,
        @Param("bookingCheckOut") LocalDate bookingCheckOut
);
}