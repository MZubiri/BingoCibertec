CREATE TABLE IF NOT EXISTS organizations (
    code VARCHAR(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    range_start INT NOT NULL,
    range_end INT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE organizations MODIFY COLUMN code VARCHAR(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL;

INSERT IGNORE INTO organizations (code, name, range_start, range_end, active) VALUES
('ADMIN', 'Administración', 0, 0, TRUE),
('LIMA_CENTRO', 'Lima Centro', 1, 600, TRUE),
('INDEPENDENCIA', 'Independencia', 601, 1200, TRUE),
('SAN_JUAN_DE_LURIGANCHO', 'San Juan de Lurigancho', 1201, 1800, TRUE),
('TRUJILLO', 'Trujillo', 1801, 2400, TRUE),
('VIRTUAL', 'Virtual', 2401, 3000, TRUE);

DROP PROCEDURE IF EXISTS DropConstraintIfExists;

CREATE PROCEDURE DropConstraintIfExists(IN tableName VARCHAR(64), IN constraintName VARCHAR(64))
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE table_schema = DATABASE() AND table_name = tableName AND constraint_name = constraintName
    ) THEN
        SET @query = CONCAT('ALTER TABLE ', tableName, ' DROP CONSTRAINT ', constraintName);
        PREPARE stmt FROM @query;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
    END IF;
END;

CALL DropConstraintIfExists('users', 'chk_users_organization');
CALL DropConstraintIfExists('bingo_cards', 'chk_bingo_cards_organization');
DROP PROCEDURE DropConstraintIfExists;

DROP PROCEDURE IF EXISTS DropForeignKeyIfExists;

CREATE PROCEDURE DropForeignKeyIfExists(IN tableName VARCHAR(64), IN constraintName VARCHAR(64))
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE table_schema = DATABASE() AND table_name = tableName AND constraint_name = constraintName AND constraint_type = 'FOREIGN KEY'
    ) THEN
        SET @query = CONCAT('ALTER TABLE ', tableName, ' DROP FOREIGN KEY ', constraintName);
        PREPARE stmt FROM @query;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
    END IF;
END;

CALL DropForeignKeyIfExists('users', 'fk_users_organization');
CALL DropForeignKeyIfExists('bingo_cards', 'fk_cards_organization');
DROP PROCEDURE DropForeignKeyIfExists;

-- Force exact matching charset and collation for referencing columns
ALTER TABLE users MODIFY COLUMN organization_code VARCHAR(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL;
ALTER TABLE bingo_cards MODIFY COLUMN organization_code VARCHAR(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL;

ALTER TABLE users ADD CONSTRAINT fk_users_organization FOREIGN KEY (organization_code) REFERENCES organizations(code);
ALTER TABLE bingo_cards ADD CONSTRAINT fk_cards_organization FOREIGN KEY (organization_code) REFERENCES organizations(code);
