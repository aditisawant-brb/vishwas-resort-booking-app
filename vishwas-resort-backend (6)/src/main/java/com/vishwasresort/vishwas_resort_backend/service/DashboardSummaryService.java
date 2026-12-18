package com.vishwasresort.vishwas_resort_backend.service;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.vishwasresort.vishwas_resort_backend.entity.Booking;
import com.vishwasresort.vishwas_resort_backend.entity.InventoryItem;
import com.vishwasresort.vishwas_resort_backend.entity.Review;
import com.vishwasresort.vishwas_resort_backend.entity.Room;
import com.vishwasresort.vishwas_resort_backend.repository.BookingRepository;
import com.vishwasresort.vishwas_resort_backend.repository.InventoryItemRepository;
import com.vishwasresort.vishwas_resort_backend.repository.ReviewRepository;
import com.vishwasresort.vishwas_resort_backend.repository.RoomRepository;

@Service
public class DashboardSummaryService {

    // Below this stock level, an ingredient is flagged as low stock on the
    // dashboard. There's no per-item reorder threshold yet, so this is a
    // simple, documented placeholder rather than a per-item setting.
    private static final double LOW_STOCK_THRESHOLD = 5.0;

    @Autowired private RoomRepository roomRepository;
    @Autowired private BookingRepository bookingRepository;
    @Autowired private ReviewRepository reviewRepository;
    @Autowired private InventoryItemRepository inventoryItemRepository;

    public Map<String, Object> getSummary() {
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("rooms", roomsSummary());
        summary.put("kitchen", kitchenSummary());
        summary.put("reviews", reviewsSummary());
        return summary;
    }

    private Map<String, Object> roomsSummary() {
        List<Room> rooms = roomRepository.findAll();
        LocalDate today = LocalDate.now();

        // Rooms actively allocated to a confirmed/checked-in stay covering today.
        List<Booking> activeToday = bookingRepository.findBookingsOverlappingRange(today, today);
        java.util.Set<String> occupiedRoomNumbers = new java.util.HashSet<>();
        for (Booking booking : activeToday) {
            if (booking.getAllocatedRooms() == null || booking.getAllocatedRooms().isBlank()) continue;
            for (String roomNumber : booking.getAllocatedRooms().split(",")) {
                occupiedRoomNumbers.add(roomNumber.trim());
            }
        }

        int maintenance = 0, dirty = 0, occupied = 0;
        for (Room room : rooms) {
            String status = room.getHousekeepingStatus();
            boolean isOccupied = occupiedRoomNumbers.contains(room.getRoomNumber());
            if ("MAINTENANCE".equalsIgnoreCase(status)) {
                maintenance++;
            } else if (isOccupied) {
                occupied++;
            } else if ("DIRTY".equalsIgnoreCase(status)) {
                dirty++;
            }
        }
        int vacant = Math.max(0, rooms.size() - occupied - maintenance - dirty);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("occupied", occupied);
        result.put("vacant", vacant);
        result.put("dirty", dirty);
        result.put("maintenance", maintenance);
        result.put("totalRooms", rooms.size());
        return result;
    }

    private Map<String, Object> kitchenSummary() {
        LocalDate today = LocalDate.now();
        List<Booking> todaysBookings = bookingRepository.findBookingsOverlappingRange(today, today);

        int veg = todaysBookings.stream().mapToInt(b -> value(b.getVegGuests())).sum();
        int nonVeg = todaysBookings.stream().mapToInt(b -> value(b.getNonVegGuests())).sum();
        int jain = todaysBookings.stream().mapToInt(b -> value(b.getJainGuests())).sum();

        long lowStockCount = inventoryItemRepository.findAll().stream()
                .filter(item -> item.getCurrentStock() < LOW_STOCK_THRESHOLD)
                .count();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("todayVeg", veg);
        result.put("todayNonVeg", nonVeg);
        result.put("todayJain", jain);
        result.put("lowStockCount", lowStockCount);
        return result;
    }

    private Map<String, Object> reviewsSummary() {
        List<Review> allReviews = reviewRepository.findAllByOrderByIdDesc();

        double average = allReviews.isEmpty() ? 0 : allReviews.stream()
                .mapToInt(r -> r.getRating() == null ? 0 : r.getRating())
                .average().orElse(0);

        List<Review> recent = allReviews.stream().limit(5).collect(Collectors.toList());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("averageRating", Math.round(average * 10.0) / 10.0);
        result.put("totalReviews", allReviews.size());
        result.put("recentReviews", recent);
        return result;
    }

    private int value(Integer v) {
        return v == null ? 0 : v;
    }
}
