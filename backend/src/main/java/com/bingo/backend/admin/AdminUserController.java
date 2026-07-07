package com.bingo.backend.admin;

import com.bingo.backend.admin.AdminDtos.AdminUserResponse;
import com.bingo.backend.admin.AdminDtos.CreateUserRequest;
import com.bingo.backend.admin.AdminDtos.UpdateUserRequest;
import com.bingo.backend.admin.AdminDtos.PasswordResetRequest;
import com.bingo.backend.auth.User;
import com.bingo.backend.auth.UserRepository;
import com.bingo.backend.card.BingoCardRepository;
import com.bingo.backend.common.ApiException;
import com.bingo.backend.common.Role;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
public class AdminUserController {
    private final UserRepository userRepository;
    private final BingoCardRepository bingoCardRepository;
    private final PasswordEncoder passwordEncoder;

    @GetMapping
    public List<AdminUserResponse> list() {
        return userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.VENDEDOR)
                .map(this::toResponse)
                .toList();
    }

    @PostMapping
    @Transactional
    public AdminUserResponse create(@RequestBody CreateUserRequest request) {
        if (userRepository.findByUsername(request.username()).isPresent()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "El nombre de usuario ya está registrado");
        }
        User user = new User();
        user.setUsername(request.username().trim());
        user.setFullName(request.fullName().trim());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(Role.VENDEDOR);
        user.setOrganizationCode(request.organizationCode());
        user.setQuotaTotal(request.quotaTotal());
        user.setQuotaUsed(0);
        user.setActive(true);

        User saved = userRepository.save(user);
        return toResponse(saved);
    }

    @PutMapping("/{id}")
    @Transactional
    public AdminUserResponse update(@PathVariable Long id, @RequestBody UpdateUserRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
        if (user.getRole() == Role.ADMIN) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No se puede editar una cuenta de administrador");
        }
        user.setFullName(request.fullName().trim());
        user.setOrganizationCode(request.organizationCode());
        user.setQuotaTotal(request.quotaTotal());

        User saved = userRepository.save(user);
        return toResponse(saved);
    }

    @PatchMapping("/{id}/toggle-active")
    @Transactional
    public AdminUserResponse toggleActive(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
        if (user.getRole() == Role.ADMIN) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No se puede desactivar un administrador");
        }
        user.setActive(!user.isActive());
        User saved = userRepository.save(user);
        return toResponse(saved);
    }

    @PatchMapping("/{id}/reset-password")
    @Transactional
    public void resetPassword(@PathVariable Long id, @RequestBody PasswordResetRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        userRepository.save(user);
    }

    @DeleteMapping("/{id}")
    @Transactional
    public void delete(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
        if (user.getRole() == Role.ADMIN) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No se puede eliminar un administrador");
        }
        long cardsCount = bingoCardRepository.countByAssignedToId(id);
        if (cardsCount > 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No se puede eliminar el representante porque ya tiene cartones generados");
        }
        userRepository.delete(user);
    }

    private AdminUserResponse toResponse(User user) {
        return new AdminUserResponse(
                user.getId(),
                user.getUsername(),
                user.getFullName(),
                user.getOrganizationCode(),
                user.getQuotaTotal(),
                user.getQuotaUsed(),
                user.isActive(),
                user.getCreatedAt()
        );
    }
}
