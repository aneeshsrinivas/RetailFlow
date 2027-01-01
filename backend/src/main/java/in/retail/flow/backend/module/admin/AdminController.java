package in.retail.flow.backend.module.admin;

import static in.retail.flow.backend.module.retail.RetailRepository.*;

import in.retail.flow.backend.module.auth.*;
import in.retail.flow.backend.module.retail.RetailRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.security.Principal;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
public class AdminController {
  private final RetailRepository db;
  private final OnboardingService onboarding;
  private final RequestLimits limits;

  public record Token(@Pattern(regexp = "[A-Za-z0-9_-]{43}") @NotBlank String token) {}

  @PostMapping("/onboarding/apply")
  @ResponseStatus(org.springframework.http.HttpStatus.ACCEPTED)
  public void apply(@Valid @RequestBody OnboardingService.Application input) {
    limits.check("apply", input.email(), 3);
    onboarding.apply(input);
  }

  @PostMapping("/onboarding/accept")
  public Map<String, Object> accept(@Valid @RequestBody Token input) {
    return onboarding.accept(input.token());
  }

  @PostMapping("/admin/invitations")
  public Map<String, UUID> invite(Principal p, @Valid @RequestBody OnboardingService.Invite input) {
    return Map.of("id", onboarding.invite(p, input));
  }

  @PostMapping("/admin/invitations/{account}/resend")
  public void resend(Principal p, @PathVariable UUID account) {
    onboarding.invitation(p, account, true);
  }

  @DeleteMapping("/admin/invitations/{account}")
  public void revoke(Principal p, @PathVariable UUID account) {
    onboarding.invitation(p, account, false);
  }

  @GetMapping("/admin/users")
  public List<Map<String, Object>> users(Principal p) {
    return db.list(
        "select"
            + " a.id,a.full_name,a.email_address,a.role,a.status,a.supplier_id,a.email_verified_at,(select"
            + " string_agg(store_id::text,',') from store_assignments where account_id=a.id and"
            + " active) as stores from accounts a where organization_id=? order by full_name",
        db.actor(p).org());
  }

  public record Status(@NotNull AccountStatus status, String reason) {}

  @PatchMapping("/admin/users/{id}/status")
  @Transactional
  public Map<String, Object> change(
      Principal p, @PathVariable UUID id, @Valid @RequestBody Status input) {
    var a = db.actor(p);
    var row =
        db.one(
            "select role,status from accounts where organization_id=? and id=? and role<>'ADMIN'"
                + " for update",
            a.org(),
            id);
    String old = (String) row.get("status");
    String next = input.status().name();
    require(
        switch (old) {
          case "PENDING_APPROVAL" -> next.equals("ACTIVE") || next.equals("REJECTED");
          case "ACTIVE" -> next.equals("SUSPENDED") || next.equals("DEACTIVATED");
          case "SUSPENDED" -> next.equals("ACTIVE") || next.equals("DEACTIVATED");
          default -> false;
        },
        "Invalid account transition");
    if (!next.equals("ACTIVE"))
      require(input.reason() != null && !input.reason().isBlank(), "Provide a reason");
    if (old.equals("PENDING_APPROVAL"))
      db.update("update supplier_applications set reason=? where account_id=?", input.reason(), id);
    db.audit(a, "ACCOUNT_" + next, id);
    db.alert(id, "Account status: " + next);
    return db.one(
        "update accounts set status=?,access_version=access_version+1,updated_at=now() where id=?"
            + " returning id,status",
        next,
        id);
  }

  public record Assignment(@NotNull UUID storeId, @NotNull UserRole role) {}

  @PatchMapping("/admin/users/{id}/assignment")
  @Transactional
  public void assign(Principal p, @PathVariable UUID id, @Valid @RequestBody Assignment r) {
    var a = db.scoped(p, r.storeId(), UserRole.ADMIN);
    require(r.role() == UserRole.MANAGER || r.role() == UserRole.CASHIER, "Staff only");
    db.one(
        "update accounts set role=?,access_version=access_version+1,updated_at=now() where id=? and"
            + " organization_id=? and role in ('MANAGER','CASHIER') and status='ACTIVE' returning"
            + " id",
        r.role().name(),
        id,
        a.org());
    db.update("update store_assignments set active=false where account_id=?", id);
    db.update(
        "insert into store_assignments(id,account_id,store_id) values(gen_random_uuid(),?,?) on"
            + " conflict(account_id,store_id) do update set active=true",
        id,
        r.storeId());
    db.audit(a, "ASSIGNMENT_CHANGED", id);
  }

  @GetMapping("/admin/supplier-approvals")
  public List<Map<String, Object>> applications(Principal p) {
    return db.list(
        "select s.*,a.full_name,a.email_address,a.status from supplier_applications s join accounts"
            + " a on a.id=s.account_id where a.organization_id=? and a.email_verified_at is not"
            + " null order by submitted_at desc",
        db.actor(p).org());
  }

  public record Branch(
      @NotBlank @Size(max = 32) String code,
      @NotBlank @Size(max = 160) String name,
      boolean active) {}

  @GetMapping("/admin/stores")
  public List<Map<String, Object>> stores(Principal p) {
    return db.list(
        "select s.*, (select count(*) from registers r where r.store_id=s.id and r.active) as terminals from stores s where organization_id=? order by code",
        db.actor(p).org());
  }

  @PostMapping("/admin/stores")
  @Transactional
  public Map<String, Object> store(Principal p, @Valid @RequestBody Branch r) {
    var a = db.actor(p);
    db.audit(a, "STORE_SAVED", r.code());
    return db.one(
        "insert into stores(id,organization_id,code,name,active) values(gen_random_uuid(),?,?,?,?)"
            + " on conflict(organization_id,code) do update set"
            + " name=excluded.name,active=excluded.active returning *",
        a.org(),
        r.code(),
        r.name(),
        r.active());
  }

  public record Tax(
      @NotBlank String name, @NotNull @DecimalMin("0") @DecimalMax("100") BigDecimal rate) {}

  @PostMapping("/admin/taxes")
  @Transactional
  public Map<String, Object> tax(Principal p, @Valid @RequestBody Tax r) {
    var a = db.actor(p);
    db.audit(a, "TAX_RULE_SAVED", r.name());
    return db.one(
        "insert into tax_rules(org,name,rate) values(?,?,?) on conflict(org,name) do update set"
            + " rate=excluded.rate returning *",
        a.org(),
        r.name(),
        r.rate());
  }

  @GetMapping({"/admin/taxes", "/manager/taxes"})
  public List<Map<String, Object>> taxes(Principal p) {
    return db.list("select * from tax_rules where org=?", db.actor(p).org());
  }

  @GetMapping("/admin/audit-logs")
  public List<Map<String, Object>> logs(
      Principal p, @RequestParam(defaultValue = "0") @Min(0) int offset) {
    return db.list(
        "select * from audit_events where org=? order by id desc limit 100 offset ?",
        db.actor(p).org(),
        offset);
  }

  public record Settings(
      @NotBlank String name,
      @Pattern(regexp = "[A-Z]{3}") @NotNull String currency,
      @NotBlank String timezone,
      boolean aiEnabled) {}

  @PutMapping("/admin/settings")
  @Transactional
  public void save(Principal p, @Valid @RequestBody Settings r) {
    var a = db.actor(p);
    require(java.time.ZoneId.getAvailableZoneIds().contains(r.timezone()), "Invalid timezone");
    db.update(
        "update organizations set"
            + " name=?,settings=jsonb_build_object('currency',?::text,'timezone',?::text,'aiEnabled',?::boolean)"
            + " where id=?",
        r.name(),
        r.currency(),
        r.timezone(),
        r.aiEnabled(),
        a.org());
    db.audit(a, "SETTINGS_SAVED", a.org());
  }

  @GetMapping("/admin/settings")
  public Map<String, Object> settings(Principal p) {
    return db.one(
        "select name,slug,settings->>'currency' as currency,settings->>'timezone' as"
            + " timezone,(settings->>'aiEnabled')::boolean as ai_enabled from organizations where"
            + " id=?",
        db.actor(p).org());
  }

  @GetMapping("/admin/stores/{store}/registers")
  public List<Map<String, Object>> registers(Principal p, @PathVariable UUID store) {
    db.scoped(p, store, UserRole.ADMIN);
    return db.list("select * from registers where store_id=?", store);
  }

  @PutMapping("/admin/stores/{store}/registers/{code}")
  @Transactional
  public void register(
      Principal p,
      @PathVariable UUID store,
      @PathVariable String code,
      @RequestParam boolean active) {
    var a = db.scoped(p, store, UserRole.ADMIN);
    db.update(
        "insert into registers values(?,?,?) on conflict(store_id,code) do update set"
            + " active=excluded.active",
        store,
        code,
        active);
    db.audit(a, "REGISTER_UPDATED", store + "/" + code);
  }
}
