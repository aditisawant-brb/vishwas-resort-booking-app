package com.vishwasresort.vishwas_resort_backend.service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.vishwasresort.vishwas_resort_backend.entity.Booking;
import com.vishwasresort.vishwas_resort_backend.entity.IngredientMapping;
import com.vishwasresort.vishwas_resort_backend.entity.InventoryItem;
import com.vishwasresort.vishwas_resort_backend.repository.BookingRepository;
import com.vishwasresort.vishwas_resort_backend.repository.IngredientMappingRepository;

@Service
public class ProcurementService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private IngredientMappingRepository ingredientMappingRepository;

    /**
     * Forecasts bulk ingredient requirements for confirmed/checked-in
     * bookings whose stay overlaps [startDate, endDate].
     *
     * Assumption (documented, since a booking's veg/non-veg selections are
     * a single flat list for the whole veg/non-veg group rather than being
     * broken down per dish per guest): every selected dish is treated as
     * being served to the full veg (or non-veg) guest count, once per
     * night of the stay. That gives "portions needed" per menu item, which
     * is then multiplied out through ingredient_mapping to get raw
     * ingredient quantities, and finally reduced by whatever is already in
     * stock.
     */
    public List<Map<String, Object>> getProcurementForecast(LocalDate startDate, LocalDate endDate) {

        List<Booking> bookings = bookingRepository.findBookingsOverlappingRange(startDate, endDate);

        // menu item name -> total portions required across all bookings
        Map<String, Integer> portionsByMenuItem = new LinkedHashMap<>();

        for (Booking booking : bookings) {
            int nights = booking.getNights() == null || booking.getNights() <= 0 ? 1 : booking.getNights();

            addPortions(portionsByMenuItem, booking.getVegSelections(), value(booking.getVegGuests()), nights);
            addPortions(portionsByMenuItem, booking.getNonVegSelections(), value(booking.getNonVegGuests()), nights);
        }

        // inventory item -> aggregated requirement info
        Map<Long, Map<String, Object>> requirementByInventoryItem = new LinkedHashMap<>();

        for (Map.Entry<String, Integer> entry : portionsByMenuItem.entrySet()) {
            String menuItemName = entry.getKey();
            int portions = entry.getValue();
            if (portions <= 0) continue;

            List<IngredientMapping> mappings = ingredientMappingRepository.findByMenuItemNameIgnoreCase(menuItemName);

            for (IngredientMapping mapping : mappings) {
                InventoryItem item = mapping.getInventoryItem();
                double required = mapping.getQuantityPerPortion() * portions;

                requirementByInventoryItem.compute(item.getId(), (id, existing) -> {
                    if (existing == null) {
                        Map<String, Object> row = new LinkedHashMap<>();
                        row.put("inventoryItemId", item.getId());
                        row.put("itemName", item.getItemName());
                        row.put("unit", item.getUnit());
                        row.put("totalRequired", round(required));
                        row.put("currentStock", item.getCurrentStock());
                        row.put("toOrder", round(Math.max(0, required - item.getCurrentStock())));
                        return row;
                    }
                    double newTotal = ((Number) existing.get("totalRequired")).doubleValue() + required;
                    existing.put("totalRequired", round(newTotal));
                    existing.put("toOrder", round(Math.max(0, newTotal - item.getCurrentStock())));
                    return existing;
                });
            }
        }

        return new ArrayList<>(requirementByInventoryItem.values());
    }

    private void addPortions(Map<String, Integer> portionsByMenuItem, String selectionsCsv, int guestCount, int nights) {
        if (selectionsCsv == null || selectionsCsv.isBlank() || guestCount <= 0) return;

        for (String rawName : selectionsCsv.split(",")) {
            String name = rawName.trim();
            if (name.isEmpty()) continue;
            int portions = guestCount * nights;
            portionsByMenuItem.merge(name, portions, Integer::sum);
        }
    }

    private int value(Integer v) {
        return v == null ? 0 : v;
    }

    private double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
