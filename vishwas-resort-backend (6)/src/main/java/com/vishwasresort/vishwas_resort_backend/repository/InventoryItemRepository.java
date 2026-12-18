package com.vishwasresort.vishwas_resort_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

import com.vishwasresort.vishwas_resort_backend.entity.InventoryItem;

public interface InventoryItemRepository extends JpaRepository<InventoryItem, Long> {
    Optional<InventoryItem> findByItemNameIgnoreCase(String itemName);
}
