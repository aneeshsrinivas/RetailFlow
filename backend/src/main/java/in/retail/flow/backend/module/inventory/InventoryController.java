package in.retail.flow.backend.module.inventory;

import static in.retail.flow.backend.module.auth.UserRole.*;
import static in.retail.flow.backend.module.retail.RetailRepository.*;

import in.retail.flow.backend.module.retail.RetailRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.security.Principal;
import java.time.LocalDate;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class InventoryController {
  private final RetailRepository db;

  public record Product(
      @NotBlank String name,
      @NotBlank String sku,
      @NotBlank String barcode,
      @NotBlank String category,
      @NotNull @PositiveOrZero @Digits(integer = 12, fraction = 2) BigDecimal price,
      @NotNull @PositiveOrZero @Digits(integer = 12, fraction = 2) BigDecimal cost,
      @NotNull UUID taxId,
      @Min(0) int reorderLevel) {}

  public record Adjustment(int delta, @NotBlank String reason) {}

  public record Promotion(
      @NotNull @DecimalMin("0") @DecimalMax("100") BigDecimal percent,
      @NotNull LocalDate starts,
      @NotNull LocalDate ends) {}

  @GetMapping({"/manager/{store}/products", "/cashier/{store}/products"})
  public List<Map<String, Object>> catalog(
      Principal p,
      @PathVariable UUID store,
      @RequestParam(defaultValue = "") String q,
      @RequestParam(defaultValue = "false") boolean low) {
    var a = db.scoped(p, store, MANAGER, CASHIER);
    String extra = a.role() == MANAGER ? ",p.cost,p.tax_id" : "";
    return db.list(
        "select"
            + " p.id,p.name,p.sku,p.barcode,p.category,p.price,p.stock,p.reorder_level,p.stock<=p.reorder_level"
            + " as low_stock,t.rate,coalesce(d.percent,0) as discount_percent"
            + extra
            + " from products p join tax_rules t on p.tax_id=t.id left join promotions d on"
            + " p.id=d.product_id and current_date between d.starts and d.ends where p.store_id=?"
            + " and p.active and (p.barcode=? or p.sku=? or p.name ilike ?) and (not ? or"
            + " p.stock<=p.reorder_level) order by p.name",
        store,
        q,
        q,
        "%" + q + "%",
        low);
  }

  @PostMapping("/manager/{store}/products")
  @Transactional
  public Map<String, Object> add(
      Principal p, @PathVariable UUID store, @RequestBody @Valid Product r) {
    var a = db.scoped(p, store, MANAGER);
    db.one("select id from tax_rules where id=? and org=?", r.taxId(), a.org());
    var row =
        db.one(
            "insert into"
                + " products(store_id,name,sku,barcode,category,price,cost,tax_id,reorder_level)"
                + " values(?,?,?,?,?,?,?,?,?) returning *",
            store,
            r.name(),
            r.sku(),
            r.barcode(),
            r.category(),
            r.price(),
            r.cost(),
            r.taxId(),
            r.reorderLevel());
    db.audit(a, "PRODUCT_ADDED", row.get("id"));
    return row;
  }

  @PutMapping("/manager/{store}/products/{id}")
  @Transactional
  public Map<String, Object> edit(
      Principal p, @PathVariable UUID store, @PathVariable UUID id, @RequestBody @Valid Product r) {
    var a = db.scoped(p, store, MANAGER);
    db.one("select id from tax_rules where id=? and org=?", r.taxId(), a.org());
    db.audit(a, "PRODUCT_CHANGED", id);
    return db.one(
        "update products set"
            + " name=?,sku=?,barcode=?,category=?,price=?,cost=?,tax_id=?,reorder_level=? where"
            + " id=? and store_id=? and active returning *",
        r.name(),
        r.sku(),
        r.barcode(),
        r.category(),
        r.price(),
        r.cost(),
        r.taxId(),
        r.reorderLevel(),
        id,
        store);
  }

  @DeleteMapping("/manager/{store}/products/{id}")
  @Transactional
  public void archive(Principal p, @PathVariable UUID store, @PathVariable UUID id) {
    var a = db.scoped(p, store, MANAGER);
    db.one("select id from products where id=? and store_id=? and active for update", id, store);
    require(
        db.update(
                "update products set active=false where id=? and stock=0 and not exists(select 1"
                    + " from purchase_items i join purchase_orders o on o.id=i.order_id where"
                    + " i.product_id=? and o.state not in ('RECEIVED','REJECTED'))",
                id,
                id)
            == 1,
        "Clear stock and open orders first");
    db.audit(a, "PRODUCT_ARCHIVED", id);
  }

  @PostMapping("/manager/{store}/products/{id}/adjustments")
  @Transactional
  public void adjust(
      Principal p,
      @PathVariable UUID store,
      @PathVariable UUID id,
      @Valid @RequestBody Adjustment r) {
    var a = db.scoped(p, store, MANAGER);
    require(r.delta() != 0, "Enter a nonzero adjustment");
    db.move(a, store, id, r.delta(), r.reason());
    db.audit(a, "STOCK_ADJUSTED", id);
  }

  @GetMapping("/manager/{store}/movements")
  public List<Map<String, Object>> history(Principal p, @PathVariable UUID store) {
    db.scoped(p, store, MANAGER);
    return db.list(
        "select m.*,p.sku from movements m join products p on m.product_id=p.id where store_id=?"
            + " order by m.id desc limit 500",
        store);
  }

  @PutMapping("/manager/{store}/products/{id}/promotion")
  @Transactional
  public void promote(
      Principal p,
      @PathVariable UUID store,
      @PathVariable UUID id,
      @Valid @RequestBody Promotion r) {
    var a = db.scoped(p, store, MANAGER);
    require(!r.ends().isBefore(r.starts()), "Invalid dates");
    db.one("select id from products where store_id=? and id=? and active", store, id);
    db.update(
        "insert into promotions(product_id,percent,starts,ends) values(?,?,?,?) on"
            + " conflict(product_id) do update set percent=excluded.percent,"
            + " starts=excluded.starts, ends=excluded.ends",
        id,
        r.percent(),
        r.starts(),
        r.ends());
    db.audit(a, "PROMOTION_SET", id);
  }

  public record BranchContact(
      @NotBlank @Size(max = 100) String name,
      @NotBlank @Size(max = 40) @Pattern(regexp = "[+0-9() .-]*[0-9][+0-9() .-]*") String phone) {}

  @GetMapping("/manager/{store}/contacts")
  public List<Map<String, Object>> contacts(Principal p, @PathVariable UUID store) {
    var a = db.scoped(p, store, MANAGER);
    return db.list(
        "select c.supplier_id,c.contact_name,c.phone from branch_contacts c join accounts a"
            + " on a.id=c.supplier_id where c.store_id=? and a.organization_id=?"
            + " and a.role='SUPPLIER' and a.status='ACTIVE'",
        store,
        a.org());
  }

  @PutMapping("/manager/{store}/contacts/{id}")
  @Transactional
  public void contact(
      Principal p,
      @PathVariable UUID store,
      @PathVariable UUID id,
      @Valid @RequestBody BranchContact r) {
    var a = db.scoped(p, store, MANAGER);
    db.one(
        "insert into branch_contacts(store_id,supplier_id,contact_name,phone)"
            + " select ?,id,?,? from accounts where id=? and organization_id=?"
            + " and role='SUPPLIER' and status='ACTIVE' on conflict(store_id,supplier_id)"
            + " do update set contact_name=excluded.contact_name,phone=excluded.phone"
            + " returning supplier_id",
        store,
        r.name().trim(),
        r.phone().trim(),
        id,
        a.org());
    db.audit(a, "BRANCH_CONTACT_UPDATED", store + "/" + id);
  }

  @GetMapping("/manager/suppliers")
  public List<Map<String, Object>> suppliers(Principal p) {
    return db.list(
        "select a.id,a.email_address,s.business,s.phone,s.categories from accounts a join"
            + " supplier_applications s on s.account_id=a.id where a.organization_id=? and"
            + " a.status='ACTIVE' and a.role='SUPPLIER'",
        db.actor(p).org());
  }

  @PostMapping("/cashier/{store}/issues")
  public void issue(Principal p, @PathVariable UUID store, @RequestParam @NotBlank String message) {
    var a = db.scoped(p, store, CASHIER);
    db.managers(store, a.email() + ": " + message);
  }
}
