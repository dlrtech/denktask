package org.denktask.backend.repository;

import org.denktask.backend.entity.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class HouseholdMemberRepositoryIT {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private HouseholdRepository householdRepository;

    @Autowired
    private HouseholdMemberRepository memberRepository;

    private User dilara;
    private User hilal;

    private Household modaEvi;
    private Household kadikoyEvi;

    @BeforeEach
    void setUp() {

        dilara = userRepository.save(
                new User(
                        "Dilara",
                        UUID.randomUUID() + "@example.com",
                        "TEST_ONLY"
                )
        );

        hilal = userRepository.save(
                new User(
                        "Hilal",
                        UUID.randomUUID() + "@example.com",
                        "TEST_ONLY"
                )
        );

        modaEvi = householdRepository.save(
                new Household("Moda Evi", hilal)
        );

        kadikoyEvi = householdRepository.save(
                new Household("Kadıköy Evi", dilara)
        );
    }

    @Test
    void shouldCreateHousehold() {

        var household = householdRepository
                .findByIdAndActiveTrue(modaEvi.getId());

        assertTrue(household.isPresent());

        assertEquals("Moda Evi", household.get().getName());

        assertEquals(hilal.getId(),
                household.get().getCreatedBy().getId());
    }

    @Test
    void shouldAllowMultipleHouseholds() {

        memberRepository.saveAndFlush(
                new HouseholdMember(
                        dilara, modaEvi, HouseholdRole.MEMBER
                )
        );

        memberRepository.saveAndFlush(
                new HouseholdMember(
                        dilara, kadikoyEvi, HouseholdRole.ADMIN
                )
        );

        List<HouseholdMember> memberships =
                memberRepository.findAllByUser_IdAndLeftAtIsNull(
                        dilara.getId()
                );

        assertEquals(2, memberships.size());

        assertTrue(memberships.stream().anyMatch(m ->
                m.getHousehold().getId().equals(modaEvi.getId())
                        && m.getRole() == HouseholdRole.MEMBER));

        assertTrue(memberships.stream().anyMatch(m ->
                m.getHousehold().getId().equals(kadikoyEvi.getId())
                        && m.getRole() == HouseholdRole.ADMIN));
    }

    @Test
    void shouldPreventDuplicateActiveMembership() {

        memberRepository.saveAndFlush(
                new HouseholdMember(
                        dilara, modaEvi, HouseholdRole.MEMBER
                )
        );

        assertThrows(
                DataIntegrityViolationException.class,
                () -> memberRepository.saveAndFlush(
                        new HouseholdMember(
                                dilara, modaEvi, HouseholdRole.MEMBER
                        )
                )
        );
    }

    @Test
    void shouldAllowLeavingHousehold() {

        HouseholdMember membership =
                memberRepository.saveAndFlush(
                        new HouseholdMember(
                                dilara, modaEvi, HouseholdRole.MEMBER
                        )
                );

        membership.leave();

        memberRepository.saveAndFlush(membership);

        assertFalse(membership.isActive());

        assertNotNull(membership.getLeftAt());

        assertFalse(
                memberRepository
                        .existsByUser_IdAndHousehold_IdAndLeftAtIsNull(
                                dilara.getId(),
                                modaEvi.getId()
                        )
        );
    }

    @Test
    void shouldAllowRejoiningHousehold() {

        HouseholdMember oldMembership =
                memberRepository.saveAndFlush(
                        new HouseholdMember(
                                dilara, modaEvi, HouseholdRole.MEMBER
                        )
                );

        oldMembership.leave();

        memberRepository.saveAndFlush(oldMembership);

        HouseholdMember newMembership =
                memberRepository.saveAndFlush(
                        new HouseholdMember(
                                dilara, modaEvi, HouseholdRole.MEMBER
                        )
                );

        assertTrue(newMembership.isActive());

        assertNotEquals(
                oldMembership.getId(),
                newMembership.getId()
        );

        assertEquals(1,
                memberRepository.countByHousehold_IdAndLeftAtIsNull(
                        modaEvi.getId()
                )
        );
    }
}