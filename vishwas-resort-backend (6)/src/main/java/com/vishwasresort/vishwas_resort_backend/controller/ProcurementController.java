package com.vishwasresort.vishwas_resort_backend.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import com.vishwasresort.vishwas_resort_backend.service.ProcurementService;

@RestController
@RequestMapping("/api/admin/kitchen")
public class ProcurementController {

    private final ProcurementService procurementService;

    public ProcurementController(ProcurementService procurementService) {
        this.procurementService = procurementService;
    }

    @GetMapping("/procurement-forecast")
    public List<Map<String, Object>> getProcurementForecast(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return procurementService.getProcurementForecast(startDate, endDate);
    }
}
