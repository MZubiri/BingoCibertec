package com.bingo.backend.organization;

public record OrganizationDto(
    String code,
    String name,
    int rangeStart,
    int rangeEnd
) {}
