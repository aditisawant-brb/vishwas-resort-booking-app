package com.vishwasresort.vishwas_resort_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

import com.vishwasresort.vishwas_resort_backend.entity.IngredientMapping;

public interface IngredientMappingRepository extends JpaRepository<IngredientMapping, Long> {

    @Query("SELECT im FROM IngredientMapping im " +
           "JOIN FETCH im.menuItem " +
           "JOIN FETCH im.inventoryItem " +
           "WHERE LOWER(im.menuItem.name) = LOWER(:menuItemName)")
    List<IngredientMapping> findByMenuItemNameIgnoreCase(String menuItemName);
}
