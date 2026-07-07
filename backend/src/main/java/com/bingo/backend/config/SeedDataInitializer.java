package com.bingo.backend.config;

import com.bingo.backend.auth.User;
import com.bingo.backend.auth.UserRepository;
import com.bingo.backend.common.Role;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@Order(1)
@RequiredArgsConstructor
public class SeedDataInitializer implements CommandLineRunner {
    private static final String INITIAL_PASSWORD = "Bingo2026";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        createUser("admin", "Administrador General", Role.ADMIN, "ADMIN", 3000);
        createUser("lima01", "Representante Lima Centro 01", Role.VENDEDOR, "LIMA_CENTRO", 600);
        createUser("lima02", "Representante Lima Centro 02", Role.VENDEDOR, "LIMA_CENTRO", 600);
        createUser("indep01", "Representante Independecia 01", Role.VENDEDOR, "INDEPENDENCIA", 600);
        createUser("indep02", "Representante Independecia 02", Role.VENDEDOR, "INDEPENDENCIA", 600);
        createUser("sjl01", "Representante SJL 01", Role.VENDEDOR, "SAN_JUAN_DE_LURIGANCHO", 600);
        createUser("sjl02", "Representante SJL 02", Role.VENDEDOR, "SAN_JUAN_DE_LURIGANCHO", 600);
        createUser("truj01", "Representante Trujillo 01", Role.VENDEDOR, "TRUJILLO", 600);
        createUser("truj02", "Representante Trujillo 02", Role.VENDEDOR, "TRUJILLO", 600);
        createUser("virt01", "Representante Virtual 01", Role.VENDEDOR, "VIRTUAL", 600);
        createUser("virt02", "Representante Virtual 02", Role.VENDEDOR, "VIRTUAL", 600);
    }

    private void createUser(String username, String fullName, Role role, String organizationCode, int quotaTotal) {
        var existing = userRepository.findByUsername(username);
        if (existing.isPresent()) {
            User user = existing.get();
            if (user.getFullName().startsWith("Vendedor ")) {
                user.setFullName(fullName);
                user.setQuotaTotal(quotaTotal);
                userRepository.save(user);
            }
            return;
        }
        User user = new User();
        user.setUsername(username);
        user.setFullName(fullName);
        user.setRole(role);
        user.setOrganizationCode(organizationCode);
        user.setQuotaTotal(quotaTotal);
        user.setQuotaUsed(0);
        user.setActive(true);
        user.setPasswordHash(passwordEncoder.encode(INITIAL_PASSWORD));
        userRepository.save(user);
    }
}
