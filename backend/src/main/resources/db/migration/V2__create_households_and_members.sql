CREATE TABLE households (
                            id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

                            name VARCHAR(100) NOT NULL,

                            created_by BIGINT NOT NULL,

                            is_active BOOLEAN NOT NULL DEFAULT TRUE,

                            created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

                            CONSTRAINT fk_household_creator
                                FOREIGN KEY (created_by)
                                    REFERENCES users(id)
                                    ON DELETE RESTRICT
);
CREATE TABLE household_members (
                                   id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

                                   user_id BIGINT NOT NULL,

                                   household_id BIGINT NOT NULL,

                                   role VARCHAR(20) NOT NULL DEFAULT 'MEMBER',

                                   joined_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

                                   left_at TIMESTAMPTZ,

                                   CONSTRAINT fk_member_user
                                       FOREIGN KEY (user_id)
                                           REFERENCES users(id)
                                           ON DELETE RESTRICT,

                                   CONSTRAINT fk_member_household
                                       FOREIGN KEY (household_id)
                                           REFERENCES households(id)
                                           ON DELETE RESTRICT,

                                   CONSTRAINT chk_member_role
                                       CHECK (role IN ('ADMIN', 'MEMBER')),

                                   CONSTRAINT chk_membership_dates
                                       CHECK (left_at IS NULL OR left_at >= joined_at)
);
CREATE UNIQUE INDEX uq_active_membership
ON household_members (user_id, household_id)
WHERE left_at IS NULL;