package in.retail.flow.backend.module.admin;

import static in.retail.flow.backend.module.retail.RetailRepository.*;

import in.retail.flow.backend.module.auth.*;
import in.retail.flow.backend.module.retail.RetailRepository;
import jakarta.validation.constraints.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class OnboardingService {
  private final RetailRepository db;
  private final JavaMailSender mail;

  @Value("${retailflow.frontend-url}")
  private String frontend;

  @Value("${retailflow.auth.mail-from}")
  private String from;

  public record Invite(
      @Email @NotBlank @Size(max = 255) String email,
      @NotBlank @Size(max = 160) String fullName,
      @NotNull UserRole role,
      @NotNull UUID storeId) {}

  public record Application(
      @NotBlank String organization,
      @Email @NotBlank @Size(max = 255) String email,
      @NotBlank @Size(max = 160) String fullName,
      @NotBlank String business,
      @NotBlank String address,
      @NotBlank String phone,
      @NotBlank String categories,
      String taxId) {}

  static String digest(String token) {
    try {
      return HexFormat.of()
          .formatHex(
              MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException(e);
    }
  }

  private void send(UUID id, String email) {
    byte[] bytes = new byte[32];
    new SecureRandom().nextBytes(bytes);
    String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    db.update("update invitations set state='REVOKED' where account_id=? and state='PENDING'", id);
    db.update("insert into invitations(account_id,token_digest) values(?,?)", id, digest(token));
    var message = new SimpleMailMessage();
    message.setFrom(from);
    message.setTo(email);
    message.setSubject("Verify your RetailFlow account");
    message.setText(
        "Open within 48 hours to confirm your email:\n"
            + frontend
            + "/invitations/accept#token="
            + token);
    mail.send(message);
  }

  private UUID create(UUID org, String email, String name, UserRole role) {
    UUID id = UUID.randomUUID();
    db.update(
        "insert into accounts(id,email_address,full_name,role,status,organization_id,supplier_id)"
            + " values(?,?,?,?,'INVITED',?,?)",
        id,
        email,
        name,
        role.name(),
        org,
        role == UserRole.SUPPLIER ? id.toString() : null);
    return id;
  }

  @Transactional
  public UUID invite(Principal p, Invite input) {
    var actor = db.scoped(p, input.storeId(), UserRole.ADMIN);
    require(
        input.role() == UserRole.MANAGER || input.role() == UserRole.CASHIER, "Staff roles only");
    String email = AuthService.normalize(input.email());
    UUID id = create(actor.org(), email, input.fullName(), input.role());
    db.update(
        "insert into store_assignments(id,account_id,store_id) values(gen_random_uuid(),?,?)",
        id,
        input.storeId());
    send(id, email);
    db.audit(actor, "STAFF_INVITED", id);
    return id;
  }

  @Transactional
  public void apply(Application input) {
    String email = AuthService.normalize(input.email());
    if (!db.list("select 1 from accounts where email_address=?", email).isEmpty()) return;
    var orgs = db.list("select id from organizations where slug=?", input.organization());
    if (orgs.isEmpty()) return;
    UUID id = create((UUID) orgs.getFirst().get("id"), email, input.fullName(), UserRole.SUPPLIER);
    db.update(
        "insert into supplier_applications(account_id,business,phone,address,categories,tax_id)"
            + " values(?,?,?,?,?,?)",
        id,
        input.business(),
        input.phone(),
        input.address(),
        input.categories(),
        input.taxId());
    send(id, email);
  }

  @Transactional
  public void invitation(Principal p, UUID id, boolean resend) {
    var a = db.actor(p);
    var user =
        db.one(
            "select email_address from accounts where id=? and organization_id=? and"
                + " status='INVITED' for update",
            id,
            a.org());
    if (resend) send(id, (String) user.get("email_address"));
    else
      db.update(
          "update invitations set state='REVOKED' where account_id=? and state='PENDING'", id);
    db.audit(a, resend ? "INVITATION_RESENT" : "INVITATION_REVOKED", id);
  }

  @Transactional
  public Map<String, Object> accept(String token) {
    var row =
        db.one(
            "update invitations set state='ACCEPTED' where token_digest=? and state='PENDING' and"
                + " expires_at>now() returning account_id",
            digest(token));
    var user =
        db.one(
            "update accounts set status=case when role='SUPPLIER' then 'PENDING_APPROVAL' else"
                + " 'ACTIVE' end,email_verified_at=now(),updated_at=now() where id=? and"
                + " status='INVITED' returning id,organization_id,role,status",
            row.get("account_id"));
    db.update(
        "insert into audit_events(org,actor,event,target) values(?,?,'EMAIL_VERIFIED',?)",
        user.get("organization_id"),
        user.get("id"),
        user.get("role"));
    if (user.get("role").equals("SUPPLIER"))
      db.update(
          "insert into alerts(recipient,message) select id,'Supplier application awaiting review'"
              + " from accounts where organization_id=? and role='ADMIN' and status='ACTIVE'",
          user.get("organization_id"));
    return Map.of("status", user.get("status"));
  }
}
