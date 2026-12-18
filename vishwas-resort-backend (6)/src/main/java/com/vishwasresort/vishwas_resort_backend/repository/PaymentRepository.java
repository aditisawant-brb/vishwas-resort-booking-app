
package com.vishwasresort.vishwas_resort_backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.vishwasresort.vishwas_resort_backend.entity.Payment;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findByBooking_Id(Long bookingId);

    Optional<Payment> findFirstByBooking_IdOrderByIdDesc(Long bookingId);
}

