package in.retail.flow.backend.module.auth.dto;

import in.retail.flow.backend.module.auth.AccountStatus;
import in.retail.flow.backend.module.auth.UserRole;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record SessionResponse(
    UUID id,
    String fullName,
    String email,
    UserRole role,
    AccountStatus status,
    UUID organizationId,
    List<String> assignedStoreIds,
    String activeStoreId,
    String supplierId,
    String currency,
    List<String> permissions,
    Instant issuedAt,
    Instant expiresAt) {}
