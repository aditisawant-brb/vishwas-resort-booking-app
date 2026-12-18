package com.vishwasresort.vishwas_resort_backend.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.*;

import com.vishwasresort.vishwas_resort_backend.service.ResortSettingsService;

@RestController
@RequestMapping("/api/settings")
public class RatesController {

    private final ResortSettingsService resortSettingsService;

    public RatesController(ResortSettingsService resortSettingsService) {
        this.resortSettingsService = resortSettingsService;
    }

    // Public (no login required) - the Guest Portal needs this before a
    // guest has even registered, purely to show a live price preview.
    // Deliberately returns ONLY the three rates, nothing else from
    // ResortSettings (no phone/email/address).
    @GetMapping("/rates")
    public Map<String, Double> getRates() {
        var s = resortSettingsService.getSettings();
        return Map.of(
                "rateAbove20Pax", s.getRateAbove20Pax() != null ? s.getRateAbove20Pax() : 1800.0,
                "rate15to19Pax", s.getRate15to19Pax() != null ? s.getRate15to19Pax() : 2000.0,
                "rateBelow15Pax", s.getRateBelow15Pax() != null ? s.getRateBelow15Pax() : 1800.0
        );
    }
}
