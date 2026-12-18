package com.vishwasresort.vishwas_resort_backend.config;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.vishwasresort.vishwas_resort_backend.entity.IngredientMapping;
import com.vishwasresort.vishwas_resort_backend.entity.InventoryItem;
import com.vishwasresort.vishwas_resort_backend.entity.MenuItem;
import com.vishwasresort.vishwas_resort_backend.repository.IngredientMappingRepository;
import com.vishwasresort.vishwas_resort_backend.repository.InventoryItemRepository;
import com.vishwasresort.vishwas_resort_backend.repository.MenuItemRepository;

/**
 * Seeds a starter set of menu items, inventory items, and the ingredient
 * mappings between them, matching the real dish names used in the Food
 * Preferences flow - so the Kitchen Procurement Engine has something to
 * calculate against out of the box instead of returning empty results on
 * a fresh database. Only runs once (skips if menu_items already has rows),
 * so it never overwrites data an admin has since edited.
 */
@Component
public class KitchenDataSeeder implements CommandLineRunner {

    @Autowired private MenuItemRepository menuItemRepository;
    @Autowired private InventoryItemRepository inventoryItemRepository;
    @Autowired private IngredientMappingRepository ingredientMappingRepository;

    @Override
    public void run(String... args) {
        if (menuItemRepository.count() > 0) return;

        Map<String, InventoryItem> inventory = new LinkedHashMap<>();
        seedInventory(inventory, "Poha (Flattened Rice)", "kg", 20);
        seedInventory(inventory, "Onion", "kg", 40);
        seedInventory(inventory, "Cooking Oil", "litre", 25);
        seedInventory(inventory, "Peanuts", "kg", 8);
        seedInventory(inventory, "Sprouted Moong", "kg", 10);
        seedInventory(inventory, "Pav Bread", "piece", 100);
        seedInventory(inventory, "Paneer", "kg", 12);
        seedInventory(inventory, "Tomato", "kg", 30);
        seedInventory(inventory, "Butter", "kg", 5);
        seedInventory(inventory, "Fresh Cream", "litre", 4);
        seedInventory(inventory, "Toor Dal", "kg", 25);
        seedInventory(inventory, "Ghee", "kg", 6);
        seedInventory(inventory, "Rice", "kg", 50);
        seedInventory(inventory, "Wheat Flour", "kg", 45);
        seedInventory(inventory, "Chicken", "kg", 15);
        seedInventory(inventory, "Milk Powder", "kg", 6);
        seedInventory(inventory, "Sugar", "kg", 20);
        seedInventory(inventory, "Mixed Vegetables", "kg", 18);
        seedInventory(inventory, "Potato", "kg", 22);

        seedMenuItem("Poha", "VEG", "Breakfast", inventory,
                entry("Poha (Flattened Rice)", 0.15), entry("Onion", 0.05), entry("Cooking Oil", 0.02), entry("Peanuts", 0.03));

        seedMenuItem("Misal Pav", "VEG", "Breakfast", inventory,
                entry("Sprouted Moong", 0.2), entry("Pav Bread", 2), entry("Cooking Oil", 0.03), entry("Onion", 0.04));

        seedMenuItem("Paneer Butter Masala", "VEG", "Main Course", inventory,
                entry("Paneer", 0.15), entry("Tomato", 0.1), entry("Butter", 0.03), entry("Fresh Cream", 0.02));

        seedMenuItem("Veg Kolhapuri", "VEG", "Main Course", inventory,
                entry("Mixed Vegetables", 0.2), entry("Onion", 0.05), entry("Tomato", 0.05), entry("Cooking Oil", 0.02));

        seedMenuItem("Mix Vegetables", "VEG", "Main Course", inventory,
                entry("Mixed Vegetables", 0.22), entry("Cooking Oil", 0.02));

        seedMenuItem("Potato Vegetables", "VEG", "Main Course", inventory,
                entry("Potato", 0.2), entry("Onion", 0.04), entry("Cooking Oil", 0.02));

        seedMenuItem("Dal Tadka", "VEG", "Main Course", inventory,
                entry("Toor Dal", 0.1), entry("Ghee", 0.01), entry("Cooking Oil", 0.01));

        seedMenuItem("Dal Fry", "VEG", "Main Course", inventory,
                entry("Toor Dal", 0.1), entry("Cooking Oil", 0.02), entry("Onion", 0.03));

        seedMenuItem("Steamed Rice", "VEG", "Rice & Bread", inventory, entry("Rice", 0.15));
        seedMenuItem("Jeera Rice", "VEG", "Rice & Bread", inventory, entry("Rice", 0.15), entry("Ghee", 0.01));
        seedMenuItem("Chapati", "VEG", "Rice & Bread", inventory, entry("Wheat Flour", 0.1), entry("Cooking Oil", 0.005));
        seedMenuItem("Tandoori Roti", "VEG", "Rice & Bread", inventory, entry("Wheat Flour", 0.1));
        seedMenuItem("Bhakari", "VEG", "Rice & Bread", inventory, entry("Wheat Flour", 0.12));

        seedMenuItem("Gulab Jamun", "VEG", "Dessert", inventory,
                entry("Milk Powder", 0.05), entry("Sugar", 0.05), entry("Ghee", 0.01));

        seedMenuItem("Chicken Sukha", "NON_VEG", "Main Course", inventory,
                entry("Chicken", 0.25), entry("Cooking Oil", 0.02), entry("Onion", 0.05));

        seedMenuItem("Chicken Masala", "NON_VEG", "Main Course", inventory,
                entry("Chicken", 0.25), entry("Tomato", 0.05), entry("Onion", 0.05), entry("Cooking Oil", 0.02));
    }

    private void seedInventory(Map<String, InventoryItem> inventory, String name, String unit, double stock) {
        InventoryItem item = inventoryItemRepository.findByItemNameIgnoreCase(name).orElseGet(() -> {
            InventoryItem i = new InventoryItem();
            i.setItemName(name);
            i.setUnit(unit);
            i.setCurrentStock(stock);
            return inventoryItemRepository.save(i);
        });
        inventory.put(name, item);
    }

    @SafeVarargs
    private void seedMenuItem(String dishName, String dietaryType, String category,
                               Map<String, InventoryItem> inventory, Map.Entry<String, Double>... ingredients) {
        MenuItem menuItem = new MenuItem();
        menuItem.setName(dishName);
        menuItem.setDietaryType(dietaryType);
        menuItem.setCategory(category);
        menuItem.setActive(true);
        menuItem = menuItemRepository.save(menuItem);

        for (Map.Entry<String, Double> ingredient : ingredients) {
            InventoryItem inventoryItem = inventory.get(ingredient.getKey());
            if (inventoryItem == null) continue;

            IngredientMapping mapping = new IngredientMapping();
            mapping.setMenuItem(menuItem);
            mapping.setInventoryItem(inventoryItem);
            mapping.setQuantityPerPortion(ingredient.getValue());
            mapping.setUnitOfMeasure(inventoryItem.getUnit());
            ingredientMappingRepository.save(mapping);
        }
    }

    private Map.Entry<String, Double> entry(String inventoryItemName, double quantityPerPortion) {
        return Map.entry(inventoryItemName, quantityPerPortion);
    }
}
