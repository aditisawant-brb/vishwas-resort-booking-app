package com.vishwasresort.vishwas_resort_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.vishwasresort.vishwas_resort_backend.entity.ResortSettings;

public interface ResortSettingsRepository extends JpaRepository<ResortSettings, Long> {
}
