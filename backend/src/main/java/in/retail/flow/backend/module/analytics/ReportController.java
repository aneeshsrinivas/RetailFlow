package in.retail.flow.backend.module.analytics;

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
public class ReportController {
  private final RetailRepository db;

  public record Expense(
      @Positive @NotNull @Digits(integer = 12, fraction = 2) BigDecimal amount,
      @NotBlank String details,
      @NotNull LocalDate incurred) {}

  @PostMapping("/manager/{store}/expenses")
  @Transactional
  public void expense(Principal p, @PathVariable UUID store, @Valid @RequestBody Expense r) {
    var a = db.scoped(p, store, MANAGER);
    db.update(
        "insert into expenses(store_id,amount,details,incurred) values(?,?,?,?)",
        store,
        r.amount(),
        r.details(),
        r.incurred());
    db.audit(a, "EXPENSE_RECORDED", store);
  }

  @GetMapping("/intelligence/stores")
  public List<Map<String, Object>> stores(Principal p) {
    var a = db.actor(p);
    allow(a.role() == ADMIN || a.role() == MANAGER);
    return db.list(
        "select id,name,code from stores s where organization_id=? and active and (? or"
            + " exists(select 1 from store_assignments m where m.store_id=s.id and m.account_id=?"
            + " and m.active)) order by code",
        a.org(),
        a.role() == ADMIN,
        a.id());
  }

  @GetMapping({"/manager/{store}/reports", "/admin/{store}/reports"})
  public Map<String, Object> report(
      Principal p,
      @PathVariable UUID store,
      @RequestParam LocalDate from,
      @RequestParam LocalDate to) {
    db.scoped(p, store, ADMIN, MANAGER);
    require(!from.isAfter(to), "Invalid period");
    var days =
        db.list(
            "select sold_at::date as day,count(*) as sales,sum(subtotal-discount) as"
                + " revenue,sum(discount) as discounts,sum(tax) as tax,sum(total) as collected from"
                + " sales where store_id=? and sold_at::date between ? and ? group by 1 order by 1",
            store,
            from,
            to);
    var products =
        db.list(
            "select p.id,p.name,coalesce(sum(i.quantity),0) as"
                + " units,coalesce(sum(i.quantity*(i.price-i.cost)-i.discount),0) as gross_profit"
                + " from products p left join (select l.* from sale_items l join sales s on"
                + " l.sale_id=s.id where s.store_id=? and sold_at::date between ? and ?) i on"
                + " i.product_id=p.id where p.store_id=? group by p.id order by units desc",
            store,
            from,
            to,
            store);
    var totals =
        db.one(
            "with summary as (select coalesce(sum(i.quantity*i.price-i.discount),0) as"
                + " revenue,coalesce(sum(i.cost*i.quantity),0) as cogs,(select"
                + " coalesce(sum(amount),0) from expenses where store_id=? and incurred between ?"
                + " and ?) as expenses from sale_items i join sales s on s.id=i.sale_id where"
                + " s.store_id=? and sold_at::date between ? and ?) select *,revenue-cogs as"
                + " gross_profit,revenue-cogs-expenses as operating_profit from summary",
            store,
            from,
            to,
            store,
            from,
            to);
    return Map.of("daily", days, "products", products, "totals", totals);
  }

  @GetMapping("/admin/reports")
  public List<Map<String, Object>> branches(
      Principal p, @RequestParam LocalDate from, @RequestParam LocalDate to) {
    var a = db.actor(p);
    allow(a.role() == ADMIN);
    require(!from.isAfter(to), "Invalid period");
    return db.list(
        "select b.id,b.name,count(s.id) as sales,coalesce(sum(s.total-s.tax),0) as revenue from"
            + " stores b left join sales s on s.store_id=b.id and s.sold_at::date between ? and ?"
            + " where b.organization_id=? group by b.id order by revenue desc",
        from,
        to,
        a.org());
  }

  @GetMapping({"/intelligence/{store}", "/intelligence/{store}/forecast"})
  public List<Map<String, Object>> forecast(Principal p, @PathVariable UUID store) {
    checkEnabled(p, store);
    var rows =
        db.list(
            """
            with weekly as (
            select i.product_id,8-((current_date-1-s.sold_at::date)/7) as week,sum(i.quantity) as units
            from sale_items i join sales s on s.id=i.sale_id
            where s.store_id=? and s.sold_at::date between current_date-56 and current_date-1 group by 1,2),
            trend as (
            select k.product_id, greatest(0,ceil(regr_intercept(coalesce(w.units,0),n)+9*regr_slope(coalesce(w.units,0),n)))::numeric as projected,
            round(regr_r2(coalesce(w.units,0),n)::numeric,3) as training_r2
            from (select product_id,min(week) as first_week from weekly group by product_id having min(week)<=5) k
            cross join lateral generate_series(k.first_week,8) as n
            left join weekly w on w.product_id=k.product_id and w.week=n group by k.product_id),
            history as (
            select product_id,sum(quantity) filter(where sold_at::date>=current_date-7) as recent,
            sum(quantity) filter(where sold_at::date<current_date-7) as earlier,
            sum(quantity) filter(where sold_at::date=current_date-7) as w1,
            sum(quantity) filter(where sold_at::date=current_date-14) as w2,
            sum(quantity) filter(where sold_at::date=current_date-21) as w3,
            sum(quantity) filter(where sold_at::date=current_date-28) as w4
            from sale_items i join sales s on s.id=i.sale_id where store_id=? and sold_at::date between current_date-28 and current_date-1 group by product_id),
            predictions as (
            select p.id,p.name,p.stock,p.reorder_level,p.price,p.cost,coalesce(h.recent,0) as last_week,
            coalesce(h.earlier,0)/3.0 as previous_weekly_mean,
            round(0.4*coalesce(w1,0)+0.3*coalesce(w2,0)+0.2*coalesce(w3,0)+0.1*coalesce(w4,0),2) as weekday_demand,
            t.training_r2,case when t.projected is not null then 'LINEAR_TREND' when h.product_id is null then 'NO_DATA' else 'WEIGHTED_AVERAGE' end as model,case when t.projected is not null then t.projected when h.product_id is null then null else ceil(0.6*coalesce(h.recent,0)+0.4*coalesce(h.earlier,0)/3.0) end as next_week,
            coalesce((select sum(quantity-received) from purchase_items pi join purchase_orders po on po.id=pi.order_id where pi.product_id=p.id and po.state in ('SENT','ACCEPTED','DISPATCHED','DELIVERED','PARTIAL')),0) as incoming
            from products p left join history h on h.product_id=p.id left join trend t on t.product_id=p.id where store_id=? and active)
            select *,greatest(0,coalesce(next_week,0)+reorder_level-stock-incoming) as suggested_units,
            case when next_week is null then 'INSUFFICIENT_HISTORY'
            when stock>2*next_week and last_week<previous_weekly_mean and price*0.95>cost then 'REVIEW_5_PERCENT_MARKDOWN'
            when stock<next_week then 'REPLENISH_FIRST' else 'HOLD' end as pricing_advice
            from predictions order by suggested_units desc,name
            """,
            store,
            store,
            store);

    var series = new HashMap<Object, double[]>();
    for (var v :
        db.list(
"""
select i.product_id, ((current_date-1-s.sold_at::date)/7) as age,sum(i.quantity) as units
from sales s join sale_items i on i.sale_id=s.id
where s.store_id=? and s.sold_at::date between current_date-364 and current_date-1
group by 1,2 order by age desc
""",
            store)) {
      int age = ((Number) v.get("age")).intValue();
      var y = series.computeIfAbsent(v.get("product_id"), key -> new double[age + 1]);
      y[y.length - age - 1] = ((Number) v.get("units")).doubleValue();
    }
    for (var r : rows) {
      var y = series.get(r.get("id"));
      r.put("history_weeks", y == null ? 0 : y.length);
      if (y == null || y.length < 16) continue;
      var fit = DemandModel.fit(y);
      r.put("model", fit.method().name());
      r.put("next_week", fit.units());
      r.put("validation", fit.validation());
      r.put("holdout", fit.holdout());
      r.remove("training_r2");
      long stock = num(r, "stock");
      r.put(
          "suggested_units",
          Math.max(0L, fit.units() + num(r, "reorder_level") - stock - num(r, "incoming")));
      boolean falling =
          ((Number) r.get("last_week")).doubleValue()
              < ((Number) r.get("previous_weekly_mean")).doubleValue();
      boolean margin =
          ((BigDecimal) r.get("price"))
                  .multiply(new BigDecimal("0.95"))
                  .compareTo((BigDecimal) r.get("cost"))
              > 0;
      r.put(
          "pricing_advice",
          stock > 2 * fit.units() && falling && margin
              ? "REVIEW_5_PERCENT_MARKDOWN"
              : stock < fit.units() ? "REPLENISH_FIRST" : "HOLD");
    }
    rows.sort(
        Comparator.comparingLong((Map<String, Object> r) -> num(r, "suggested_units")).reversed());
    return rows;
  }

  static long num(Map<String, Object> r, String key) {
    return ((Number) r.get(key)).longValue();
  }

  @GetMapping("/intelligence/{store}/{view:performance|restock|pricing}")
  public List<Map<String, Object>> view(
      Principal p, @PathVariable UUID store, @PathVariable String view) {
    var keys =
        switch (view) {
          case "performance" -> List.of("model", "history_weeks", "validation", "holdout");
          case "restock" ->
              List.of("stock", "incoming", "reorder_level", "next_week", "suggested_units");
          default -> List.of("price", "pricing_advice", "next_week");
        };
    var rows = forecast(p, store);
    for (var r : rows)
      r.keySet().removeIf(k -> !keys.contains(k) && !k.equals("id") && !k.equals("name"));
    return rows;
  }

  @GetMapping("/intelligence/{store}/seasonality")
  public List<Map<String, Object>> seasons(Principal p, @PathVariable UUID store) {
    checkEnabled(p, store);
    return db.list(
"""
select i.product_id,date_trunc('month',s.sold_at)::date as month,
extract(isodow from s.sold_at)::int as weekday,sum(i.quantity) as units,count(distinct s.sold_at::date) as selling_days
from sales s join sale_items i on s.id=i.sale_id where s.store_id=? and s.sold_at::date between current_date-730 and current_date-1
group by 1,2,3 order by 1,2,3
""",
        store);
  }

  void checkEnabled(Principal p, UUID store) {
    var a = db.scoped(p, store, ADMIN, MANAGER);
    allow(
        !db.list(
                "select 1 from organizations where id=? and"
                    + " coalesce((settings->>'aiEnabled')::boolean,true)",
                a.org())
            .isEmpty());
  }
}
