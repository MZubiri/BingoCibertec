package com.bingo.backend.config;

import com.bingo.backend.common.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class SystemConfigController {
    private final SystemConfigRepository systemConfigRepository;

    @GetMapping("/api/public/configs/win-notifications")
    public Map<String, Boolean> getWinNotifications() {
        String value = systemConfigRepository.findById("win_notifications_enabled")
                .map(SystemConfig::getValue)
                .orElse("true");
        return Map.of("enabled", "true".equalsIgnoreCase(value));
    }

    @GetMapping("/api/admin/configs")
    public List<SystemConfig> list() {
        return systemConfigRepository.findAll();
    }

    @PutMapping("/api/admin/configs")
    @Transactional
    public List<SystemConfig> update(@RequestBody List<SystemConfig> configs) {
        for (SystemConfig cfg : configs) {
            SystemConfig existing = systemConfigRepository.findById(cfg.getKey())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Configuración no encontrada: " + cfg.getKey()));
            existing.setValue(cfg.getValue());
            systemConfigRepository.save(existing);
        }
        return systemConfigRepository.findAll();
    }
}
