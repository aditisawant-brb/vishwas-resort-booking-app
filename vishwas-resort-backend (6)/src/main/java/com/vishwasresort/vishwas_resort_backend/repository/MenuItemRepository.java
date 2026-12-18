package com.vishwasresort.vishwas_resort_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

import com.vishwasresort.vishwas_resort_backend.entity.MenuItem;

public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {
    Optional<MenuItem> findByNameIgnoreCase(String name);
    List<MenuItem> findAllByIsActiveTrue();
}
