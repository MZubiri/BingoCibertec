-- Disable foreign key checks temporarily to safely clean up old data
SET FOREIGN_KEY_CHECKS = 0;

-- Drop existing organization constraints
ALTER TABLE users DROP CONSTRAINT chk_users_organization;
ALTER TABLE bingo_cards DROP CONSTRAINT chk_bingo_cards_organization;

-- Resize column length to 50 characters to prevent truncation error for SAN_JUAN_DE_LURIGANCHO (22 chars)
ALTER TABLE users MODIFY COLUMN organization_code VARCHAR(50) NOT NULL;
ALTER TABLE bingo_cards MODIFY COLUMN organization_code VARCHAR(50) NOT NULL;

-- Delete old vendedor users, their audits, and idempotency requests
DELETE FROM audit_logs WHERE user_id IN (SELECT id FROM users WHERE role = 'VENDEDOR');
DELETE FROM idempotency_requests WHERE user_id IN (SELECT id FROM users WHERE role = 'VENDEDOR');
DELETE FROM users WHERE role = 'VENDEDOR';

-- Update existing cards organization codes based on their serial numbers
UPDATE bingo_cards SET organization_code = 'LIMA_CENTRO' WHERE CAST(serial AS UNSIGNED) BETWEEN 1 AND 600;
UPDATE bingo_cards SET organization_code = 'INDEPENDENCIA' WHERE CAST(serial AS UNSIGNED) BETWEEN 601 AND 1200;
UPDATE bingo_cards SET organization_code = 'SAN_JUAN_DE_LURIGANCHO' WHERE CAST(serial AS UNSIGNED) BETWEEN 1201 AND 1800;
UPDATE bingo_cards SET organization_code = 'TRUJILLO' WHERE CAST(serial AS UNSIGNED) BETWEEN 1801 AND 2400;
UPDATE bingo_cards SET organization_code = 'VIRTUAL' WHERE CAST(serial AS UNSIGNED) BETWEEN 2401 AND 3000;

-- Add new constraints for Cibertec campuses
ALTER TABLE users ADD CONSTRAINT chk_users_organization CHECK (organization_code IN ('LIMA_CENTRO', 'INDEPENDENCIA', 'SAN_JUAN_DE_LURIGANCHO', 'TRUJILLO', 'VIRTUAL', 'ADMIN'));
ALTER TABLE bingo_cards ADD CONSTRAINT chk_bingo_cards_organization CHECK (organization_code IN ('LIMA_CENTRO', 'INDEPENDENCIA', 'SAN_JUAN_DE_LURIGANCHO', 'TRUJILLO', 'VIRTUAL'));

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;
