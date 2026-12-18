package com.vishwasresort.vishwas_resort_backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

@Entity
@Table(name = "menu_items")
public class MenuItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Matched (case-insensitively) against the dish names guests pick in
    // Food Preferences (Booking.vegSelections / nonVegSelections), which
    // are stored as free-text comma-joined dish names rather than IDs.
    @NotBlank
    @Column(unique = true)
    private String name;

    // VEG, NON_VEG, or JAIN
    private String dietaryType;

    // e.g. Breakfast, Main Course, Rice & Bread, Dessert, Beverage
    private String category;

    private boolean isActive = true;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDietaryType() { return dietaryType; }
    public void setDietaryType(String dietaryType) { this.dietaryType = dietaryType; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public boolean isActive() { return isActive; }
    public void setActive(boolean active) { isActive = active; }
}
