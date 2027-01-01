package in.retail.flow.backend.module.billing;

import static in.retail.flow.backend.module.retail.RetailRepository.*;

import in.retail.flow.backend.module.auth.UserRole;
import in.retail.flow.backend.module.retail.RetailRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.*;
import java.security.Principal;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Handles POS checkout, server-side pricing/tax calculation, idempotent sale retries, and receipt
 * retrieval for cashiers.
 */
@Service
@RequiredArgsConstructor
public class BillingService {
  private final RetailRepository db;

  public record Item(@NotNull UUID productId, @Min(1) @Max(100000) int quantity) {}

  public record Checkout(
      @NotNull UUID saleId,
      @NotNull @Pattern(regexp = "CASH|CARD|UPI") String payment,
      @Size(max = 100) String reference,
      @NotEmpty @Size(max = 200) List<@Valid @NotNull Item> items) {}

  record Line(
      Item item,
      String name,
      BigDecimal price,
      BigDecimal cost,
      BigDecimal discount,
      BigDecimal tax) {}

  static BigDecimal percent(BigDecimal amount, BigDecimal rate) {
    return amount.multiply(rate).movePointLeft(2).setScale(2, RoundingMode.HALF_UP);
  }

  @Transactional
  public Map<String, Object> checkout(Principal p, UUID store, Checkout r) {
    var a = db.scoped(p, store, UserRole.CASHIER);
    String ref = "CASH".equals(r.payment()) ? null : r.reference();
    require(
        "CASH".equals(r.payment()) || ref != null && !ref.isBlank(), "Payment reference required");
    var items = r.items().stream().sorted(Comparator.comparing(Item::productId)).toList();
    require(
        items.stream().map(Item::productId).distinct().count() == items.size(),
        "Merge duplicate products");
    // A retry of the same sale must never consume more stock.
    db.list("select pg_advisory_xact_lock(hashtextextended(?::text,0))", r.saleId());
    if (!db.list("select id from sales where id=?", r.saleId()).isEmpty()) {
      var prev =
          db.one(
              "select payment,reference from sales where id=? and store_id=? and cashier=?",
              r.saleId(),
              store,
              a.id());
      var rows = db.list("select product_id,quantity from sale_items where sale_id=?", r.saleId());
      require(
          prev.get("payment").equals(r.payment())
              && Objects.equals(prev.get("reference"), ref)
              && rows.size() == items.size()
              && items.stream()
                  .allMatch(
                      i ->
                          rows.contains(
                              Map.of("product_id", i.productId(), "quantity", i.quantity()))),
          "Sale ID already used with different data");
      return receipt(p, r.saleId());
    }
    BigDecimal subtotal = BigDecimal.ZERO, discount = BigDecimal.ZERO, tax = BigDecimal.ZERO;
    var lines = new ArrayList<Line>();
    for (var i : items) {
      // Lock product rows in sorted SKU order to prevent deadlocks under concurrent checkouts.
      var row =
          db.one(
              "select p.name,p.stock,p.price,p.cost,t.rate,coalesce(d.percent,0) as pct from"
                  + " products p join tax_rules t on t.id=p.tax_id left join promotions d on"
                  + " p.id=d.product_id and current_date between d.starts and d.ends where p.id=?"
                  + " and p.store_id=? and p.active for update of p",
              i.productId(),
              store);
      require((int) row.get("stock") >= i.quantity(), "Insufficient stock for " + row.get("name"));
      var price = (BigDecimal) row.get("price");
      var gross = price.multiply(BigDecimal.valueOf(i.quantity()));
      var off = percent(gross, (BigDecimal) row.get("pct"));
      var vat = percent(gross.subtract(off), (BigDecimal) row.get("rate"));
      lines.add(
          new Line(i, (String) row.get("name"), price, (BigDecimal) row.get("cost"), off, vat));
      subtotal = subtotal.add(gross);
      discount = discount.add(off);
      tax = tax.add(vat);
    }
    db.update(
        "insert into sales(id,store_id,cashier,payment,reference,subtotal,discount,tax,total,currency)"
            + " values(?,?,?,?,?,?,?,?,?,(select coalesce(settings->>'currency','USD')"
            + " from organizations where id=?))",
        r.saleId(),
        store,
        a.id(),
        r.payment(),
        ref,
        subtotal,
        discount,
        tax,
        subtotal.subtract(discount).add(tax),
        a.org());
    for (var l : lines) {
      db.update(
          "insert into sale_items(sale_id,product_id,name,quantity,price,cost,discount,tax)"
              + " values(?,?,?,?,?,?,?,?)",
          r.saleId(),
          l.item.productId(),
          l.name,
          l.item.quantity(),
          l.price,
          l.cost,
          l.discount,
          l.tax);
      db.move(a, store, l.item.productId(), -l.item.quantity(), "Sale " + r.saleId());
    }
    db.audit(a, "SALE_RECORDED", r.saleId());
    return receipt(p, r.saleId());
  }

  public Map<String, Object> receipt(Principal p, UUID id) {
    var a = db.actor(p);
    var bill = db.one("select * from sales where id=? and cashier=?", id, a.id());
    db.scoped(p, (UUID) bill.get("store_id"), UserRole.CASHIER);
    return Map.of(
        "sale",
        bill,
        "items",
        db.list(
            "select product_id,name,quantity,price,discount,tax,price*quantity-discount+tax as"
                + " total from sale_items where sale_id=?",
            id));
  }
}
