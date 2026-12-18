package com.vishwasresort.vishwas_resort_backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "ingredient_mapping")
public class IngredientMapping {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "menu_item_id", nullable = false)
    private MenuItem menuItem;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "inventory_item_id", nullable = false)
    private InventoryItem inventoryItem;

    // How much of the inventory item one portion of this menu item uses.
    private double quantityPerPortion;

    private String unitOfMeasure;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public MenuItem getMenuItem() { return menuItem; }
    public void setMenuItem(MenuItem menuItem) { this.menuItem = menuItem; }

    public InventoryItem getInventoryItem() { return inventoryItem; }
    public void setInventoryItem(InventoryItem inventoryItem) { this.inventoryItem = inventoryItem; }

    public double getQuantityPerPortion() { return quantityPerPortion; }
    public void setQuantityPerPortion(double quantityPerPortion) { this.quantityPerPortion = quantityPerPortion; }

    public String getUnitOfMeasure() { return unitOfMeasure; }
    public void setUnitOfMeasure(String unitOfMeasure) { this.unitOfMeasure = unitOfMeasure; }
}
