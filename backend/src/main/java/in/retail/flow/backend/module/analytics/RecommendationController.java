package in.retail.flow.backend.module.analytics;

import static in.retail.flow.backend.module.auth.UserRole.*;
import static in.retail.flow.backend.module.retail.RetailRepository.*;

import in.retail.flow.backend.module.procurement.ProcurementController;
import in.retail.flow.backend.module.retail.RetailRepository;
import java.math.*;
import java.security.Principal;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/intelligence/{store}")
@Transactional
public class RecommendationController {
  private final RetailRepository db;
  private final ReportController reports;
  private final ProcurementController orders;

  public record Decision(UUID supplierId, String reason) {}

  @GetMapping("/history")
  public List<Map<String, Object>> history(
      Principal p, @PathVariable UUID store, @RequestParam(defaultValue = "100") int limit) {
    reports.checkEnabled(p, store);
    require(limit > 0 && limit <= 1000, "Choose a limit between 1 and 1000");
    return db.list(
        "select h.*,p.name,p.cost,h.as_of=current_date as fresh from demand_history h join products"
            + " p on p.id=h.product_id where h.store_id=? order by created_at desc,h.id limit ?",
        store,
        limit);
  }

  @PostMapping("/recommendations")
  public List<Map<String, Object>> generate(Principal p, @PathVariable UUID store) {
    var actor = db.scoped(p, store, MANAGER);
    for (var row : reports.forecast(p, store)) {
      String kind =
          ReportController.num(row, "suggested_units") > 0
              ? "RESTOCK"
              : "REVIEW_5_PERCENT_MARKDOWN".equals(row.get("pricing_advice")) ? "PRICE" : null;
      db.update(
          "insert into"
              + " demand_history(store_id,product_id,model,units,suggested,advice,price,kind,state)"
              + " values(?,?,?,?,?,?,?,?,?) on conflict do nothing",
          store,
          row.get("id"),
          row.get("model"),
          row.get("next_week"),
          row.get("suggested_units"),
          row.get("pricing_advice"),
          row.get("price"),
          kind,
          kind == null ? "OBSERVED" : "PENDING");
    }
    db.audit(actor, "DEMAND_SNAPSHOT", store);
    return db.list("select * from demand_history where store_id=? and as_of=current_date", store);
  }

  @PostMapping("/recommendations/{id}/{action:approve|reject|apply}")
  public Map<String, Object> decide(
      Principal p,
      @PathVariable UUID store,
      @PathVariable UUID id,
      @PathVariable String action,
      @RequestBody(required = false) Decision input) {
    var actor = db.scoped(p, store, MANAGER);
    reports.checkEnabled(p, store);
    var r =
        db.one(
            "select *,as_of=current_date as fresh from demand_history where id=? and store_id=? for"
                + " update",
            id,
            store);
    var state = r.get("state");
    UUID order = null;
    String next;
    String reason = input == null ? null : input.reason();
    if (action.equals("reject")) {
      require(
          ("PENDING".equals(state) || "APPROVED".equals(state))
              && reason != null
              && !reason.isBlank()
              && reason.length() <= 500,
          "Provide a rejection reason for an open recommendation");
      next = "REJECTED";
    } else {
      require(Boolean.TRUE.equals(r.get("fresh")), "Generate a new daily forecast");
      if (action.equals("approve")) {
        require("PENDING".equals(state), "Expected a pending recommendation");
        next = "APPROVED";
      } else {
        require("APPROVED".equals(state), "Approval required before applying");
        var product = (UUID) r.get("product_id");
        db.one(
            "select id from products where id=? and store_id=? and active for update",
            product,
            store);
        var now =
            reports.forecast(p, store).stream()
                .filter(v -> product.equals(v.get("id")))
                .findFirst()
                .orElseThrow();
        if ("RESTOCK".equals(r.get("kind"))) {
          long units = ReportController.num(now, "suggested_units");
          require(
              units == ReportController.num(r, "suggested")
                  && units > 0
                  && units <= Integer.MAX_VALUE,
              "Restock need changed");
          require(input != null && input.supplierId() != null, "Select a supplier");
          order =
              (UUID)
                  orders
                      .order(
                          p,
                          store,
                          new ProcurementController.Order(
                              input.supplierId(),
                              List.of(
                                  new ProcurementController.Line(
                                      product, (int) units, (BigDecimal) now.get("cost")))))
                      .get("id");
        } else {
          var price =
              ((BigDecimal) r.get("price"))
                  .multiply(new BigDecimal("0.95"))
                  .setScale(2, RoundingMode.HALF_UP);
          require(
              "REVIEW_5_PERCENT_MARKDOWN".equals(now.get("pricing_advice"))
                  && r.get("price").equals(now.get("price"))
                  && price.compareTo((BigDecimal) now.get("cost")) > 0,
              "Price advice changed");
          require(
              db.update(
                      "update products set price=? where id=? and not exists(select 1 from"
                          + " promotions where product_id=? and current_date between starts and"
                          + " ends)",
                      price,
                      product,
                      product)
                  == 1,
              "Review the current promotion first");
        }
        next = "APPLIED";
      }
    }
    db.audit(actor, "RECOMMENDATION_" + next, id);
    return db.one(
        "update demand_history set state=?,decided_by=?,reason=?,order_id=? where id=? returning *",
        next,
        actor.id(),
        reason,
        order,
        id);
  }
}
