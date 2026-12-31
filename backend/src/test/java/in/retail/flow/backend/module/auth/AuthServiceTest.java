package in.retail.flow.backend.module.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import in.retail.flow.backend.common.exceptions.ApiProblemException;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class AuthServiceTest {
  private final AccountRepository accounts = mock(AccountRepository.class);
  private final AuthMailer mailer = mock(AuthMailer.class);
  private final OtpEncoder encoder = new OtpEncoder("0123456789abcdef0123456789abcdef");
  private final AuthStore store = mock(AuthStore.class);
  private final AuthService service = new AuthService(accounts, mailer, encoder, store);

  @Test
  void requestCodeIgnoresUnknownAccountWithoutSendingEmail() {
    when(accounts.findByEmailAddress("unknown@retailflow.test")).thenReturn(Optional.empty());
    service.requestCode("  UNKNOWN@RetailFlow.test ");
    verify(mailer, never()).sendOneTimeCodeEmail(any(), any());
    verify(store, never()).saveCode(any(), any());
  }

  @Test
  void requestCodeIgnoresSuspendedAccount() {
    Account suspended = new Account();
    suspended.setId(UUID.randomUUID());
    suspended.setEmailAddress("suspended@retailflow.test");
    suspended.setStatus(AccountStatus.SUSPENDED);
    when(accounts.findByEmailAddress("suspended@retailflow.test"))
        .thenReturn(Optional.of(suspended));

    service.requestCode("suspended@retailflow.test");
    verify(mailer, never()).sendOneTimeCodeEmail(any(), any());
  }

  @Test
  void requestCodeSendsOtpForActiveAccount() {
    Account active = new Account();
    active.setId(UUID.randomUUID());
    active.setEmailAddress("admin@retailflow.test");
    active.setStatus(AccountStatus.ACTIVE);
    active.setAccessVersion(0L);
    when(accounts.findByEmailAddress("admin@retailflow.test")).thenReturn(Optional.of(active));

    service.requestCode("admin@retailflow.test");
    verify(store).saveCode(eq("admin@retailflow.test"), any());
    verify(mailer).sendOneTimeCodeEmail(eq("admin@retailflow.test"), any());
  }

  @Test
  void verifyRejectsWhenRedeemFails() {
    Account active = new Account();
    active.setId(UUID.randomUUID());
    active.setEmailAddress("admin@retailflow.test");
    active.setStatus(AccountStatus.ACTIVE);
    active.setAccessVersion(0L);
    active.setEmailVerifiedAt(Instant.now());
    when(accounts.findByEmailAddress("admin@retailflow.test")).thenReturn(Optional.of(active));
    when(store.redeemCode(any(), any(), eq(0L), any(), any(), any())).thenReturn(false);

    assertThatThrownBy(() -> service.verify("admin@retailflow.test", "123456", null))
        .isInstanceOf(ApiProblemException.class);
  }

  @Test
  void rolePermissionsReflectStrictWorkspaceSeparation() {
    assertThat(RolePermissions.forRole(UserRole.ADMIN)).doesNotContain("POS_ACCESS");
    assertThat(RolePermissions.forRole(UserRole.MANAGER)).doesNotContain("POS_ACCESS");
    assertThat(RolePermissions.forRole(UserRole.CASHIER)).contains("POS_ACCESS", "SALE_CREATE");
    assertThat(RolePermissions.forRole(UserRole.SUPPLIER))
        .contains("SUPPLIER_CATALOG_MANAGE")
        .doesNotContain("GOODS_RECEIPT_CONFIRM");
  }
}
