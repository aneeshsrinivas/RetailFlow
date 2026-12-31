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
@RequiredArgsConstructor
@RequestMapping("/api")
public class ProcurementController {
  private final RetailRepository db;

  public record Line(
      @NotNull UUID productId,
      @Positive int quantity,
      @NotNull @PositiveOrZero @Digits(integer = 12, fraction = 2) BigDecimal unitCost) {}

  public record Order(
      @NotNull UUID supplierId, @NotEmpty @Size(max = 200) List<@Valid @NotNull Line> items) {}

  public record Transition(@NotBlank String state, @Size(max = 500) String note) {}

  public record Receipt(
      @NotNull UUID receiptId,
      @NotNull UUID productId,
      @Positive int accepted,
      @PositiveOrZero int damaged,
      String note) {}

  @PostMapping("/manager/{store}/orders")
  @Transactional
  public Map<String, Object> order(
      Principal p, @PathVariable UUID store, @Valid @RequestBody Order input) {
    var a = db.scoped(p, store, MANAGER);
    db.one(
        "select id from accounts where id=? and organization_id=? and status='ACTIVE' and"
            + " role='SUPPLIER'",
        input.supplierId(),
        a.org());
    var row =
        db.one(
            "insert into purchase_orders(store_id,supplier) values(?,?) returning *",
            store,
            input.supplierId());
    for (var l : input.items().stream().sorted(Comparator.comparing(Line::productId)).toList()) {
      db.one(
          "select id from products where id=? and store_id=? and active for update",
          l.productId(),
          store);
      db.update(
          "insert into purchase_items(order_id,product_id,quantity,price) values(?,?,?,?)",
          row.get("id"),
          l.productId(),
          l.quantity(),
          l.unitCost());
    }
    db.alert(input.supplierId(), "Order received: " + row.get("id"));
    db.audit(a, "ORDER_SENT", row.get("id"));
    return row;
  }

  private static final String ORDERS =
      "select o.*,i.product_id,p.name,i.quantity,i.received,i.price,i.quantity*i.price as"
          + " line_total from purchase_orders o join purchase_items i on o.id=i.order_id join"
          + " products p on p.id=i.product_id join stores s on s.id=o.store_id ";

  @GetMapping("/manager/{store}/orders")
  public List<Map<String, Object>> orders(Principal p, @PathVariable UUID store) {
    db.scoped(p, store, MANAGER);
    return db.list(ORDERS + "where o.store_id=? order by o.created_at desc", store);
  }

  @GetMapping("/supplier/orders")
  public List<Map<String, Object>> assigned(Principal p) {
    var a = db.actor(p);
    allow(a.role() == SUPPLIER);
    return db.list(
        ORDERS + "where o.supplier=? and s.organization_id=? order by o.created_at desc",
        a.id(),
        a.org());
  }

  @PatchMapping("/supplier/orders/{id}")
  @Transactional
  public Map<String, Object> progress(
      Principal p, @PathVariable UUID id, @Valid @RequestBody Transition r) {
    var a = db.actor(p);
    allow(a.role() == SUPPLIER);
    var order =
        db.one(
            "select o.state,o.store_id from purchase_orders o join stores s on s.id=o.store_id"
                + " where o.id=? and supplier=? and s.organization_id=? and s.active for update of"
                + " o",
            id,
            a.id(),
            a.org());
    String next = r.state();
    require(
        switch ((String) order.get("state")) {
          case "SENT" -> next.equals("ACCEPTED") || next.equals("REJECTED");
          case "ACCEPTED" -> next.equals("DISPATCHED");
          case "DISPATCHED" -> next.equals("DELIVERED");
          default -> false;
        },
        "Invalid order transition");
    if (next.equals("REJECTED"))
      require(r.note() != null && !r.note().isBlank(), "Rejection reason required");
    db.managers((UUID) order.get("store_id"), id + " " + next);
    db.audit(a, "ORDER_" + next, id);
    return db.one(
        "update purchase_orders set state=?,note=?,updated_at=now() where id=? returning *",
        next,
        r.note(),
        id);
  }

  @PostMapping("/manager/{store}/orders/{id}/receive")
  @Transactional
  public Map<String, Object> receive(
      Principal p, @PathVariable UUID store, @PathVariable UUID id, @Valid @RequestBody Receipt r) {
    var a = db.scoped(p, store, MANAGER);
    var order =
        db.one("select * from purchase_orders where store_id=? and id=? for update", store, id);
    require(
        Set.of("DISPATCHED", "DELIVERED", "PARTIAL").contains(order.get("state")),
        "Order cannot be received");
    var line =
        db.one(
            "update purchase_items set received=received+? where order_id=? and product_id=? and"
                + " quantity-received>=? returning price",
            r.accepted(),
            id,
            r.productId(),
            (long) r.accepted() + r.damaged());
    db.update(
        "insert into goods_receipts(id,order_id,product_id,accepted,damaged,note)"
            + " values(?,?,?,?,?,?)",
        r.receiptId(),
        id,
        r.productId(),
        r.accepted(),
        r.damaged(),
        r.note());
    db.move(a, store, r.productId(), r.accepted(), "Receipt " + r.receiptId());
    db.update("update products set cost=? where id=?", line.get("price"), r.productId());
    db.audit(a, "GOODS_RECEIVED", r.receiptId());
    db.alert(
        (UUID) order.get("supplier"),
        "Goods receipt " + id + ", accepted " + r.accepted() + ", damaged " + r.damaged());
    return db.one(
        "update purchase_orders set state=case when exists(select 1 from purchase_items where"
            + " order_id=? and received<quantity) then 'PARTIAL' else 'RECEIVED'"
            + " end,updated_at=now() where id=? returning *",
        id,
        id);
  }
}
