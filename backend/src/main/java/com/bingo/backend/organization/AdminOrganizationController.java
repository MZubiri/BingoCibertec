package com.bingo.backend.organization;

import com.bingo.backend.auth.UserRepository;
import com.bingo.backend.card.BingoCardRepository;
import com.bingo.backend.common.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@RestController
@RequestMapping("/api/admin/organizations")
@RequiredArgsConstructor
public class AdminOrganizationController {
    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;
    private final BingoCardRepository bingoCardRepository;

    @GetMapping
    public List<Organization> list() {
        return organizationRepository.findAll().stream()
                .filter(o -> !"ADMIN".equals(o.getCode()))
                .toList();
    }

    @PostMapping
    @Transactional
    public Organization create(@RequestBody OrganizationDto request) {
        String code = request.code().trim().toUpperCase();
        if (code.isEmpty() || "ADMIN".equals(code)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Código de sede no válido");
        }
        if (organizationRepository.existsById(code)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "El código de sede ya existe");
        }

        Organization org = new Organization();
        org.setCode(code);
        org.setName(request.name().trim());
        org.setRangeStart(0);
        org.setRangeEnd(0);
        org.setActive(true);

        return organizationRepository.save(org);
    }

    @PutMapping("/{code}")
    @Transactional
    public Organization update(@PathVariable String code, @RequestBody OrganizationDto request) {
        Organization org = organizationRepository.findById(code)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Sede no encontrada"));
        if ("ADMIN".equals(code)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No se puede editar la sede administrativa");
        }

        org.setName(request.name().trim());
        org.setRangeStart(0);
        org.setRangeEnd(0);

        return organizationRepository.save(org);
    }

    @PatchMapping("/{code}/toggle-active")
    @Transactional
    public Organization toggleActive(@PathVariable String code) {
        Organization org = organizationRepository.findById(code)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Sede no encontrada"));
        if ("ADMIN".equals(code)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No se puede desactivar la sede administrativa");
        }
        org.setActive(!org.isActive());
        return organizationRepository.save(org);
    }

    @DeleteMapping("/{code}")
    @Transactional
    public void delete(@PathVariable String code) {
        Organization org = organizationRepository.findById(code)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Sede no encontrada"));
        if ("ADMIN".equals(code)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No se puede eliminar la sede administrativa");
        }
        
        // Check if any users are registered in this organization
        // (Note: we will change organizationCode to String in User)
        long usersCount = userRepository.countByOrganizationCode(code);
        if (usersCount > 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No se puede eliminar la sede porque tiene representantes registrados");
        }

        // Check if any cards are mapped to this organization
        long cardsCount = bingoCardRepository.countByOrganizationCode(code);
        if (cardsCount > 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No se puede eliminar la sede porque tiene cartones generados");
        }

        organizationRepository.delete(org);
    }
}
