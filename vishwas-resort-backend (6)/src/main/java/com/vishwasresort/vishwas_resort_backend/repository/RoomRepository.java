package com.vishwasresort.vishwas_resort_backend.repository;

import com.vishwasresort.vishwas_resort_backend.entity.Room; // Change .model to .entity if your Room class is in the entity folder
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RoomRepository extends JpaRepository<Room, String> {
}
