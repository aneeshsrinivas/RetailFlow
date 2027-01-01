package in.retail.flow.backend.module.billing;

import in.retail.flow.backend.module.auth.UserRole;
import in.retail.flow.backend.module.retail.RetailRepository;
import jakarta.validation.Valid;
import java.security.Principal;
import java.time.LocalDate;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/cashier")
class BillingController {
  private final BillingService service;
  private final RetailRepository db;

  @PostMapping("/{store}/sales")
  Map<String, Object> checkout(
      Principal p, @PathVariable UUID store, @Valid @RequestBody BillingService.Checkout r) {
    return service.checkout(p, store, r);
  }

  @GetMapping("/invoices/{id}")
  Map<String, Object> receipt(Principal p, @PathVariable UUID id) {
    return service.receipt(p, id);
  }

  @GetMapping("/{store}/sales")
  Map<String, Object> sales(Principal p, @PathVariable UUID store, @RequestParam LocalDate day) {
    var a = db.scoped(p, store, UserRole.CASHIER);
    return Map.of(
        "transactions",
        db.list(
            "select s.*, (select sum(i.quantity) from sale_items i where i.sale_id=s.id) as items_count from sales s where store_id=? and cashier=? and sold_at::date=? order by"
                + " sold_at desc",
            store,
            a.id(),
            day),
        "summary",
        db.list(
            "select payment,currency,count(*) as transactions,sum(total) as total from sales where"
                + " store_id=? and cashier=? and sold_at::date=? group by payment,currency",
            store,
            a.id(),
            day));
  }
}
