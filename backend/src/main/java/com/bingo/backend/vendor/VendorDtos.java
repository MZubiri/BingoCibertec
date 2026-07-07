package com.bingo.backend.vendor;

public final class VendorDtos {
    private VendorDtos() {
    }

    public record VendorDashboardResponse(
            String fullName,
            String organizationCode,
            long totalInOrganization,
            long assignedInOrganization,
            long availableInOrganization
    ) {
    }
}
