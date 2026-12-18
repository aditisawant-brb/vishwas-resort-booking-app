
package com.vishwasresort.vishwas_resort_backend.repository;

import com.vishwasresort.vishwas_resort_backend.entity.Room;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Lock;

import jakarta.persistence.LockModeType;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    List<Room> findByRoomNumberInOrderByRoomNumberAsc(
            Collection<String> roomNumbers
    );

    Optional<Room> findByRoomNumber(String roomNumber);
}
