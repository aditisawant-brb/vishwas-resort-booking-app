package com.vishwasresort.vishwas_resort_backend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.vishwasresort.vishwas_resort_backend.entity.Booking;
import com.vishwasresort.vishwas_resort_backend.service.BookingService;
import com.vishwasresort.vishwas_resort_backend.service.DashboardSummaryService;

/**
 * Backs the admin dashboard widgets (pending approvals, upcoming stays,
 * kitchen dietary planning). These endpoints previously did not exist,
 * which is why the frontend was getting 403/404 responses.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminDashboardController {

    private final BookingService bookingService;
    private final DashboardSummaryService dashboardSummaryService;

    public AdminDashboardController(BookingService bookingService, DashboardSummaryService dashboardSummaryService) {
        this.bookingService = bookingService;
        this.dashboardSummaryService = dashboardSummaryService;
    }

    @GetMapping("/dashboard/summary")
    public Map<String, Object> getDashboardSummary() {
        return dashboardSummaryService.getSummary();
    }

    @GetMapping("/bookings/pending")
    public List<Booking> getPendingBookings() {
        return bookingService.getPendingBookings();
    }

    @GetMapping("/bookings/upcoming")
    public List<Booking> getUpcomingBookings() {
        return bookingService.getUpcomingBookings();
    }

    @GetMapping("/kitchen/preferences-summary")
    public Map<String, Object> getKitchenPreferencesSummary() {
        return bookingService.getKitchenPreferencesSummary();
    }
}
