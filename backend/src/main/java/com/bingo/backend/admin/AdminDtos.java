package com.bingo.backend.admin;

import com.bingo.backend.card.CardStatus;
import com.bingo.backend.common.OrganizationCode;
import java.time.Instant;
import java.util.List;

public final class AdminDtos {
    private AdminDtos() {
    }

    public record DashboardResponse(
            long totalCards,
            long assignedCards,
            long availableCards,
            long cancelledCards,
            List<OrganizationStats> organizations,
            List<SellerStats> sellers
    ) {
    }

    public record OrganizationStats(
            String organizationCode,
            String organizationName,
            long total,
            long assigned,
            long available,
            long cancelled
    ) {
    }

    public record SellerStats(
            Long userId,
            String username,
            String fullName,
            String organizationCode,
            long soldCards
    ) {
    }

    public record AdminCardResponse(
            Long id,
            String serial,
            String organizationCode,
            CardStatus status,
            String buyerName,
            String sellerName,
            Instant assignedAt,
            Instant cancelledAt
    ) {
    }

    public record AdminUserResponse(
            Long id,
            String username,
            String fullName,
            String organizationCode,
            int quotaTotal,
            int quotaUsed,
            boolean active,
            Instant createdAt
    ) {
    }

    public record CreateUserRequest(
            String username,
            String fullName,
            String password,
            String organizationCode,
            int quotaTotal
    ) {
    }

    public record UpdateUserRequest(
            String fullName,
            String organizationCode,
            int quotaTotal
    ) {
    }

    public record PasswordResetRequest(
            String password
    ) {
    }
}
