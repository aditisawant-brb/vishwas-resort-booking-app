package com.vishwasresort.vishwas_resort_backend.entity;

/**
 * Payment status for a booking. Null until an admin confirms availability
 * (the booking becomes CONFIRMED), at which point it starts at PENDING.
 * Only an admin marking a verified payment moves it to COMPLETED - this is
 * never set automatically by the system.
 */
public enum PaymentStatus {
    PENDING,
    COMPLETED
}
