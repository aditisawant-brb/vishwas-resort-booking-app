
package com.vishwasresort.vishwas_resort_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.vishwasresort.vishwas_resort_backend.entity.BookingRoom;
import com.vishwasresort.vishwas_resort_backend.entity.BookingRoomId;

@Repository
public interface BookingRoomRepository
        extends JpaRepository<BookingRoom, BookingRoomId> {

    List<BookingRoom> findByBooking_Id(Long bookingId);

    void deleteByBooking_Id(Long bookingId);
}

