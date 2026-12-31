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

  @Modifying
  @Query(
      "update Account a set a.emailVerifiedAt = :now, a.updatedAt = :now"
          + " where a.emailAddress = :email and a.emailVerifiedAt is null")
  int markEmailVerified(String email, Instant now);
}
