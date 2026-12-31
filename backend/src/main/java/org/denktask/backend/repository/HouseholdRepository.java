package org.denktask.backend.repository;

import org.denktask.backend.entity.Household;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface HouseholdRepository
        extends JpaRepository<Household, Long> {

    Optional<Household> findByIdAndActiveTrue(Long id);

    List<Household> findAllByCreatedBy_IdAndActiveTrue(Long userId);

}