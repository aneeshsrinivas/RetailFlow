package in.retail.flow.backend.module.auth;

import java.time.Instant;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Idempotently provisions the initial administrator account from RETAILFLOW_ADMIN_EMAIL on first
 * startup. Never overrides an existing suspended/deactivated account or changes an existing role.
 */
@Component
@RequiredArgsConstructor
public class AdministratorBootstrap implements ApplicationRunner {
  private final AccountRepository accounts;
  private final org.springframework.jdbc.core.JdbcTemplate jdbc;

  @Value("${retailflow.auth.admin-email:}")
  private String adminEmail;

  @Override
  @Transactional
  public void run(ApplicationArguments args) {
    if (adminEmail == null || adminEmail.isBlank()) {
      return;
    }
    String normalized = AuthService.normalize(adminEmail);
    if (accounts.findByEmailAddress(normalized).isPresent()
        || Boolean.TRUE.equals(
            jdbc.queryForObject(
                "select exists(select 1 from accounts a join organizations o on"
                    + " a.organization_id=o.id where o.slug='retailflow' and a.role='ADMIN')",
                Boolean.class))) {
      return;
    }

    Instant now = Instant.now();
    Account admin = new Account();
    admin.setOrganizationId(
        jdbc.queryForObject("select id from organizations where slug='retailflow'", UUID.class));
    admin.setId(UUID.randomUUID());
    admin.setEmailAddress(normalized);
    admin.setFullName("Platform Administrator");
    admin.setRole(UserRole.ADMIN);
    admin.setStatus(AccountStatus.ACTIVE);
    admin.setAccessVersion(0L);
    admin.setCreatedAt(now);
    admin.setUpdatedAt(now);
    accounts.save(admin);
  }
}
