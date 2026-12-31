package in.retail.flow.backend.module.retail;

import in.retail.flow.backend.common.exceptions.ApiProblemException;
import in.retail.flow.backend.module.auth.*;
import java.security.Principal;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class RetailRepository {
  private final JdbcTemplate jdbc;

  public record Actor(UUID id, UUID org, UserRole role, String email) {}

  public static void require(boolean ok, String message) {
    if (!ok) throw new ApiProblemException(HttpStatus.BAD_REQUEST, null, message);
  }

  public static void allow(boolean ok) {
    if (!ok) throw new ApiProblemException(HttpStatus.FORBIDDEN, null, "Access denied");
  }

  public List<Map<String, Object>> list(String sql, Object... args) {
    return jdbc.queryForList(sql, args);
  }

  public Map<String, Object> one(String sql, Object... args) {
    var rows = list(sql, args);
    if (rows.size() != 1)
      throw new ApiProblemException(HttpStatus.NOT_FOUND, null, "Record unavailable");
    return rows.getFirst();
  }

  public int update(String sql, Object... args) {
    return jdbc.update(sql, args);
  }

  public Actor actor(Principal principal) {
    var row =
        one(
            "select id,organization_id,role from accounts where email_address=? and status='ACTIVE'"
                + " and organization_id is not null",
            principal.getName());
    return new Actor(
        (UUID) row.get("id"),
        (UUID) row.get("organization_id"),
        UserRole.valueOf(row.get("role").toString()),
        principal.getName());
  }

  public Actor scoped(Principal p, UUID store, UserRole... roles) {
    Actor a = actor(p);
    allow(Arrays.asList(roles).contains(a.role()));
    allow(
        !list(
                "select 1 from stores s where s.id=? and s.organization_id=? and s.active and (? or"
                    + " exists(select 1 from store_assignments m where m.store_id=s.id and"
                    + " m.account_id=? and active))",
                store,
                a.org(),
                a.role() == UserRole.ADMIN,
                a.id())
            .isEmpty());
    return a;
  }

  public void audit(Actor a, String event, Object target) {
    update(
        "insert into audit_events(org,actor,event,target) values(?,?,?,?)",
        a.org(),
        a.id(),
        event,
        target.toString());
  }

  public void alert(UUID id, String message) {
    update("insert into alerts(recipient,message) values(?,?)", id, message);
  }

  public void managers(UUID store, String message) {
    update(
        "insert into alerts(recipient,message) select a.id,? from accounts a join store_assignments"
            + " m on m.account_id=a.id join stores s on m.store_id=s.id and"
            + " s.organization_id=a.organization_id where m.store_id=? and m.active and"
            + " a.role='MANAGER' and a.status='ACTIVE'",
        message,
        store);
  }

  public void move(Actor a, UUID store, UUID item, int delta, String reason) {
    var row =
        one(
            "update products set stock=stock+? where id=? and store_id=? and active and stock+?>=0"
                + " returning stock,reorder_level,name",
            delta,
            item,
            store,
            delta);
    update(
        "insert into movements(product_id,actor,delta,balance,reason) values(?,?,?,?,?)",
        item,
        a.id(),
        delta,
        row.get("stock"),
        reason);
    if (delta < 0 && (int) row.get("stock") <= (int) row.get("reorder_level")) {
      String msg = "Low stock: " + row.get("name") + " (" + row.get("stock") + ")";
      managers(store, msg);
      if (a.role() == UserRole.CASHIER) alert(a.id(), msg);
    }
  }
}
