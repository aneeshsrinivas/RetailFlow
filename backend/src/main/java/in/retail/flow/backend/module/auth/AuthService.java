package in.retail.flow.backend.module.auth;

import in.retail.flow.backend.common.exceptions.ApiProblemException;
import in.retail.flow.backend.common.responses.ProblemCode;
import in.retail.flow.backend.module.auth.dto.SessionResponse;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.Nullable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {
  public static final Duration SESSION_LIFETIME = Duration.ofHours(8);

  private final AccountRepository accounts;
  private final AuthMailer mailer;
  private final OtpEncoder encoder;
  private final AuthStore store;
  private final SecureRandom random = new SecureRandom();

  public static String normalize(String email) {
    return email.strip().toLowerCase(Locale.ROOT);
  }

  public void requestCode(String email) {
    String normalized = normalize(email);
    Optional<Account> account = accounts.findByEmailAddress(normalized).filter(Account::isActive);
    if (account.isEmpty()) {
      return;
    }

    long version = account.get().getAccessVersion();
    String code = String.format(Locale.ROOT, "%06d", random.nextInt(1_000_000));
    store.saveCode(normalized, encoder.encode(normalized, version, code));
    mailer.sendOneTimeCodeEmail(normalized, code);
  }

  @Transactional
  public String verify(String email, String code, @Nullable String previousToken) {
    String normalized = normalize(email);
    long version =
        accounts
            .findByEmailAddress(normalized)
            .filter(Account::isActive)
            .map(Account::getAccessVersion)
            .orElseThrow(AuthService::invalidCode);

    String digest = encoder.encode(normalized, version, code);
    String token = newSessionToken();

    boolean verified =
        store.redeemCode(
            normalized,
            digest,
            version,
            token,
            previousToken,
            () -> verifyAccountAndGetId(normalized));
    if (!verified) {
      throw invalidCode();
    }
    return token;
  }

  private String verifyAccountAndGetId(String email) {
    accounts.markEmailVerified(email, Instant.now());
    return accounts
        .findByEmailAddress(email)
        .filter(Account::isActive)
        .orElseThrow(AuthService::invalidCode)
        .getId()
        .toString();
  }

  public Optional<Account> sessionAccount(@Nullable String token) {
    return store
        .findSession(token)
        .flatMap(
            fields -> {
              try {
                return accounts
                    .findById(UUID.fromString(fields.get("accountId")))
                    .filter(a -> a.isActive() && a.getEmailVerifiedAt() != null)
                    .filter(a -> Long.toString(a.getAccessVersion()).equals(fields.get("version")));
              } catch (IllegalArgumentException ex) {
                return Optional.empty();
              }
            });
  }

  public SessionResponse session(String email, String sessionToken) {
    Account account =
        accounts
            .findByEmailAddressAndEmailVerifiedAtIsNotNull(email)
            .filter(Account::isActive)
            .orElseThrow(AuthService::invalidCode);

    Instant now =
        store
            .findSession(sessionToken)
            .map(x -> x.get("issuedAt"))
            .map(Instant::parse)
            .orElseThrow(AuthService::invalidCode);
    List<String> stores = accounts.stores(account.getId());
    return new SessionResponse(
        account.getId(),
        account.getFullName(),
        account.getEmailAddress(),
        account.getRole(),
        account.getStatus(),
        account.getOrganizationId(),
        stores,
        stores.isEmpty() ? null : stores.getFirst(),
        account.getSupplierId(),
        accounts.currency(account.getOrganizationId()),
        RolePermissions.forRole(account.getRole()),
        now,
        now.plus(SESSION_LIFETIME));
  }

  public void signOut(@Nullable String token) {
    store.deleteSession(token);
  }

  private String newSessionToken() {
    byte[] bytes = new byte[32];
    random.nextBytes(bytes);
    return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
  }

  private static ApiProblemException invalidCode() {
    return new ApiProblemException(
        HttpStatus.UNAUTHORIZED,
        ProblemCode.UNAUTHORIZED,
        "The sign-in code is invalid or expired.");
  }
}
