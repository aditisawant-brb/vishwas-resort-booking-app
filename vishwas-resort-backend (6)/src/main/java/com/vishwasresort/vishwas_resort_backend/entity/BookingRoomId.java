
package com.vishwasresort.vishwas_resort_backend.entity;

import java.io.Serializable;
import java.util.Objects;

public class BookingRoomId implements Serializable {

    private Long booking;
    private Long room;

    public BookingRoomId() {}

    public BookingRoomId(Long booking, Long room) {
        this.booking = booking;
        this.room = room;
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) return true;
        if (!(obj instanceof BookingRoomId)) return false;

        BookingRoomId that = (BookingRoomId) obj;

        return Objects.equals(booking, that.booking)
                && Objects.equals(room, that.room);
    }

    @Override
    public int hashCode() {
        return Objects.hash(booking, room);
    }
}

