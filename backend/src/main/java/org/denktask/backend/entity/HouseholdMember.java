package org.denktask.backend.entity;

import jakarta.persistence.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "household_members")
public class HouseholdMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "household_id", nullable = false)
    private Household household;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private HouseholdRole role = HouseholdRole.MEMBER;

    @Column(name = "joined_at", nullable = false,
            updatable = false)
    private OffsetDateTime joinedAt;

    @Column(name = "left_at")
    private OffsetDateTime leftAt;

    protected HouseholdMember() {
    }

    public HouseholdMember(User user,
                           Household household,
                           HouseholdRole role) {
        this.user = user;
        this.household = household;
        this.role = role;
    }

    @PrePersist
    protected void onCreate() {
        joinedAt = OffsetDateTime.now();
    }

    public void leave() {
        if (leftAt != null) {
            throw new IllegalStateException(
                    "Membership is already inactive"
            );
        }
        leftAt = OffsetDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public Household getHousehold() {
        return household;
    }

    public HouseholdRole getRole() {
        return role;
    }

    public OffsetDateTime getJoinedAt() {
        return joinedAt;
    }

    public OffsetDateTime getLeftAt() {
        return leftAt;
    }

    public boolean isActive() {
        return leftAt == null;
    }
}