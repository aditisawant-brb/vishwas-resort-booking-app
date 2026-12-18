package com.vishwasresort.vishwas_resort_backend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DiningController {

    /** Starter package data; move this list to a database table when an admin menu exists. */
    @GetMapping("/api/dining/packages")
    public Map<String, Object> packages() {
        return Map.of("success", true, "data", List.of(
                Map.of("type", "VEG", "name", "Veg Package", "selectionLimit", "Any Two",
                        "items", List.of("Paneer", "Dal", "Seasonal Vegetable", "Rice")),
                Map.of("type", "NON_VEG", "name", "Non-Veg Package", "selectionLimit", "Any One",
                        "items", List.of("Chicken Curry", "Egg Curry", "Fish Curry"))));
    }
}
