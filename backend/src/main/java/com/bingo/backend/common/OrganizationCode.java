package com.bingo.backend.common;

public enum OrganizationCode {
    LIMA_CENTRO,
    INDEPENDENCIA,
    SAN_JUAN_DE_LURIGANCHO,
    TRUJILLO,
    VIRTUAL,
    ADMIN;

    public static OrganizationCode fromSerial(String serial) {
        int value = Integer.parseInt(serial);
        if (value >= 1 && value <= 600) {
            return LIMA_CENTRO;
        }
        if (value >= 601 && value <= 1200) {
            return INDEPENDENCIA;
        }
        if (value >= 1201 && value <= 1800) {
            return SAN_JUAN_DE_LURIGANCHO;
        }
        if (value >= 1801 && value <= 2400) {
            return TRUJILLO;
        }
        if (value >= 2401 && value <= 3000) {
            return VIRTUAL;
        }
        throw new IllegalArgumentException("Serial fuera de rango: " + serial);
    }
}
