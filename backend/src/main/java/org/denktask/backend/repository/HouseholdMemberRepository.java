package org.denktask.backend.repository;

import org.denktask.backend.entity.HouseholdMember;
import org.denktask.backend.entity.HouseholdRole;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface HouseholdMemberRepository
        extends JpaRepository<HouseholdMember, Long> {

    List<HouseholdMember> findAllByUser_IdAndLeftAtIsNull(
            Long userId
    );

    List<HouseholdMember> findAllByHousehold_IdAndLeftAtIsNull(
            Long householdId
    );

    Optional<HouseholdMember> findByUser_IdAndHousehold_IdAndLeftAtIsNull(
            Long userId,
            Long householdId
    );

    boolean existsByUser_IdAndHousehold_IdAndLeftAtIsNull(
            Long userId,
            Long householdId
    );

    long countByHousehold_IdAndLeftAtIsNull(
            Long householdId
    );

    long countByHousehold_IdAndRoleAndLeftAtIsNull(
            Long householdId,
            HouseholdRole role
    );

}