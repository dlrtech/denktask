package org.denktask.backend.repository;

import org.denktask.backend.entity.User;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class UserRepositoryIT {

    @Autowired
    private UserRepository userRepository;

    @Test
    void shouldSaveAndFindUserByEmail() {

        // Arrange
        String email = UUID.randomUUID() + "@example.com";

        User user = new User(
                "Dilara",
                email,
                "TEST_ONLY"
        );

        // Act
        User savedUser = userRepository.saveAndFlush(user);

        Optional<User> foundUser =
                userRepository.findByEmailIgnoreCase(email);

        // Assert
        assertNotNull(savedUser.getId());

        assertTrue(foundUser.isPresent());

        assertEquals("Dilara", foundUser.get().getName());

        assertEquals(email, foundUser.get().getEmail());

        assertTrue(foundUser.get().isActive());

        assertNotNull(foundUser.get().getCreatedAt());
    }
}