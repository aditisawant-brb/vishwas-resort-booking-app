package com.vishwasresort.vishwas_resort_backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.vishwasresort.vishwas_resort_backend.entity.ResortSettings;
import com.vishwasresort.vishwas_resort_backend.repository.ResortSettingsRepository;

@Service
public class ResortSettingsService {

    @Autowired
    private ResortSettingsRepository resortSettingsRepository;

    /** There's always exactly one settings row (id=1). Created with sensible
     *  defaults the first time anyone asks for it. */
    public ResortSettings getSettings() {
        return resortSettingsRepository.findById(1L).orElseGet(() -> {
            ResortSettings defaults = new ResortSettings();
            defaults.setId(1L);
            defaults.setResortName("Vishwas Resort");
            defaults.setTagline("A peaceful family getaway");
            defaults.setCheckInTime("12:00 PM");
            defaults.setCheckOutTime("11:00 AM");
            return resortSettingsRepository.save(defaults);
        });
    }

    public ResortSettings updateSettings(ResortSettings updated) {
    ResortSettings settings = getSettings();
    settings.setResortName(updated.getResortName());
    settings.setTagline(updated.getTagline());
    settings.setPhone(updated.getPhone());
    settings.setEmail(updated.getEmail());
    settings.setAddress(updated.getAddress());
    settings.setCheckInTime(updated.getCheckInTime());
    settings.setCheckOutTime(updated.getCheckOutTime());
    settings.setDescription(updated.getDescription());

    // NEW RATE FIELDS:
    settings.setRateAbove20Pax(updated.getRateAbove20Pax());
    settings.setRate15to19Pax(updated.getRate15to19Pax());
    settings.setRateBelow15Pax(updated.getRateBelow15Pax());

    return resortSettingsRepository.save(settings);
}
}
