package in.retail.flow.backend.module.procurement;

import static in.retail.flow.backend.module.auth.UserRole.*;
import static in.retail.flow.backend.module.retail.RetailRepository.*;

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
@RequestMapping("/api")
@RequiredArgsConstructor
public class VendorController {
  private final RetailRepository db;

  public record Offering(
      @NotBlank String sku,
      @NotBlank String name,
      @PositiveOrZero @NotNull @Digits(integer = 12, fraction = 2) BigDecimal price,
      boolean available) {}

  public record Contact(
      @NotBlank String phone, @NotBlank String address, @NotBlank String categories) {}

  @GetMapping("/supplier/profile")
  public Map<String, Object> profile(Principal p) {
    return db.one(
        "select business,phone,address,categories,tax_id from supplier_applications where"
            + " account_id=?",
        db.actor(p).id());
  }

  @PatchMapping("/supplier/profile")
  @Transactional
  public void edit(Principal p, @RequestBody @Valid Contact r) {
    var a = db.actor(p);
    db.one(
        "update supplier_applications set phone=?,address=?,categories=? where account_id=?"
            + " returning account_id",
        r.phone(),
        r.address(),
        r.categories(),
        a.id());
    db.audit(a, "SUPPLIER_EDITED", a.id());
  }

  @GetMapping("/supplier/products")
  public List<Map<String, Object>> own(Principal p) {
    return db.list("select * from offerings where supplier=? order by name", db.actor(p).id());
  }

  @GetMapping("/manager/suppliers/{id}/products")
  public List<Map<String, Object>> catalog(Principal p, @PathVariable UUID id) {
    return db.list(
        "select o.* from offerings o join accounts a on o.supplier=a.id where a.id=? and"
            + " a.organization_id=? and a.status='ACTIVE' order by o.name",
        id,
        db.actor(p).org());
  }

  @PutMapping("/supplier/products")
  @Transactional
  public void offer(Principal p, @Valid @RequestBody Offering r) {
    var a = db.actor(p);
    allow(a.role() == SUPPLIER);
    db.update(
        "insert into offerings values(?,?,?,?,?) on conflict(supplier,sku) do update set"
            + " name=excluded.name,price=excluded.price,available=excluded.available",
        a.id(),
        r.sku(),
        r.name(),
        r.price(),
        r.available());
    db.audit(a, "OFFER_CHANGED", r.sku());
  }
}
