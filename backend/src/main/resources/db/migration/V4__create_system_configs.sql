CREATE TABLE IF NOT EXISTS system_configs (
    config_key VARCHAR(100) NOT NULL PRIMARY KEY,
    config_value VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO system_configs (config_key, config_value) VALUES
('win_notifications_enabled', 'true');
