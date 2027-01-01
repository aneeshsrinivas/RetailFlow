package in.retail.flow.backend.module.auth;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface AccountRepository extends JpaRepository<Account, UUID> {
  Optional<Account> findByEmailAddress(String emailAddress);

  Optional<Account> findByEmailAddressAndEmailVerifiedAtIsNotNull(String emailAddress);

  @Query(
      value =
          "select cast(s.id as text) from stores s join accounts a on"
              + " a.organization_id=s.organization_id where a.id=:account and s.active and"
              + " (a.role='ADMIN' or exists(select 1 from store_assignments m where"
              + " m.account_id=a.id and m.active and m.store_id=s.id)) order by s.code",
      nativeQuery = true)
  java.util.List<String> stores(UUID account);

  @Query(
      value = "select coalesce(settings->>'currency','USD') from organizations where id=:org",
      nativeQuery = true)
  String currency(UUID org);

  @Modifying
  @Query(
      "update Account a set a.emailVerifiedAt = :now, a.updatedAt = :now"
          + " where a.emailAddress = :email and a.emailVerifiedAt is null")
  int markEmailVerified(String email, Instant now);
}
