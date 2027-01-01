package in.retail.flow.backend.module.retail;

import static org.junit.jupiter.api.Assertions.*;

import in.retail.flow.backend.common.exceptions.ApiProblemException;
import in.retail.flow.backend.module.admin.*;
import in.retail.flow.backend.module.analytics.*;
import in.retail.flow.backend.module.billing.*;
import in.retail.flow.backend.module.inventory.*;
import in.retail.flow.backend.module.procurement.*;
import java.math.BigDecimal;
import java.nio.file.*;
import java.security.Principal;
import java.time.LocalDate;
import java.util.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.*;
import org.springframework.transaction.support.TransactionTemplate;

class RetailFlowTest {

  // Run on a disposable PostgreSQL database. All objects live in a rolled-back random schema.
  @Test
  @EnabledIfEnvironmentVariable(named = "RF_TEST_URL", matches = "jdbc:postgresql:.*")
  void fullCycle() throws Exception {
    var ds = new DriverManagerDataSource(System.getenv("RF_TEST_URL"));
    var jdbc = new JdbcTemplate(ds);
    var tx = new TransactionTemplate(new DataSourceTransactionManager(ds));
    var db = new RetailRepository(jdbc);
    var admin = new AdminController(db, null, null);
    var inv = new InventoryController(db);
    var po = new ProcurementController(db);
    var billing = new BillingService(db);
    var reports = new ReportController(db);
    String ddl =
        Files.readString(Path.of("src/main/resources/db/changelog/001-initial-auth-schema.sql"))
            + "\n"
            + Files.readString(Path.of("src/main/resources/db/changelog/002-retail.sql"))
            + "\n"
            + Files.readString(Path.of("src/main/resources/db/changelog/003-sale-currency.sql"))
            + "\n"
            + Files.readString(Path.of("src/main/resources/db/changelog/004-intelligence.sql"));
    String dataset = Files.readString(Path.of("src/test/resources/synthetic-history.sql"));
    tx.executeWithoutResult(
        status -> {
          status.setRollbackOnly();
          String schema = "t" + UUID.randomUUID().toString().replace("-", "");
          jdbc.execute("create schema " + schema);
          jdbc.execute("set local search_path=" + schema);
          jdbc.execute(ddl);
          var organizationId = jdbc.queryForObject("select id from organizations", UUID.class);
          for (var role : List.of("ADMIN", "CASHIER", "MANAGER", "SUPPLIER", "OTHER")) {
            db.update(
                "insert into accounts(id,email_address,full_name,role,status,organization_id)"
                    + " values(gen_random_uuid(),?,?,?,'ACTIVE',?)",
                role,
                role,
                role.equals("OTHER") ? "SUPPLIER" : role,
                organizationId);
          }
          Principal a = () -> "ADMIN",
              m = () -> "MANAGER",
              c = () -> "CASHIER",
              s = () -> "SUPPLIER",
              other = () -> "OTHER";
          UUID store =
              (UUID) admin.store(a, new AdminController.Branch("B", "Branch", true)).get("id");
          var sender =
              org.mockito.Mockito.mock(org.springframework.mail.javamail.JavaMailSender.class);
          var onboarding = new OnboardingService(db, sender);
          onboarding.invite(
              a,
              new OnboardingService.Invite(
                  "new@example.test",
                  "New staff",
                  in.retail.flow.backend.module.auth.UserRole.CASHIER,
                  store));
          onboarding.apply(
              new OnboardingService.Application(
                  "retailflow",
                  "vendor@example.test",
                  "Owner",
                  "Farm",
                  "Street",
                  "1234567890",
                  "Food",
                  null));
          var captor =
              org.mockito.ArgumentCaptor.forClass(org.springframework.mail.SimpleMailMessage.class);
          org.mockito.Mockito.verify(sender, org.mockito.Mockito.times(2)).send(captor.capture());
          String staff = captor.getAllValues().getFirst().getText().split("#token=")[1];
          String vendor = captor.getValue().getText().split("#token=")[1];
          assertEquals("ACTIVE", onboarding.accept(staff).get("status"));
          assertThrows(ApiProblemException.class, () -> onboarding.accept(staff));
          assertEquals("PENDING_APPROVAL", onboarding.accept(vendor).get("status"));
          var vendorId =
              jdbc.queryForObject(
                  "select id from accounts where email_address='vendor@example.test'", UUID.class);
          assertEquals(
              "ACTIVE",
              admin
                  .change(
                      a,
                      vendorId,
                      new AdminController.Status(
                          in.retail.flow.backend.module.auth.AccountStatus.ACTIVE, null))
                  .get("status"));
          UUID tax = (UUID) admin.tax(a, new AdminController.Tax("GST", BigDecimal.TEN)).get("id");
          assertThrows(ApiProblemException.class, () -> inv.catalog(m, store, "", false));
          db.update(
              "insert into store_assignments(id,account_id,store_id) select gen_random_uuid(),id,?"
                  + " from accounts where email_address in ('MANAGER','CASHIER')",
              store);
          UUID prod =
              (UUID)
                  inv.add(
                          m,
                          store,
                          new InventoryController.Product(
                              "Milk",
                              "MILK",
                              "123",
                              "Dairy",
                              BigDecimal.TEN,
                              BigDecimal.ONE,
                              tax,
                              3))
                      .get("id");
          var order =
              new ProcurementController.Order(
                  db.actor(s).id(),
                  List.of(new ProcurementController.Line(prod, 5, BigDecimal.ONE)));
          var id = (UUID) po.order(m, store, order).get("id");
          assertTrue(po.assigned(other).isEmpty());
          assertThrows(
              ApiProblemException.class,
              () -> po.progress(other, id, new ProcurementController.Transition("ACCEPTED", "")));
          for (String state : List.of("ACCEPTED", "DISPATCHED"))
            po.progress(s, id, new ProcurementController.Transition(state, ""));
          assertEquals(0, inv.catalog(c, store, "123", false).getFirst().get("stock"));
          var r = new ProcurementController.Receipt(UUID.randomUUID(), prod, 5, 0, "");
          po.receive(m, store, id, r);
          assertThrows(ApiProblemException.class, () -> po.receive(m, store, id, r));
          var today = jdbc.queryForObject("select current_date", LocalDate.class);
          inv.promote(
              m, store, prod, new InventoryController.Promotion(BigDecimal.TEN, today, today));
          var sale =
              new BillingService.Checkout(
                  UUID.randomUUID(), "CASH", null, List.of(new BillingService.Item(prod, 2)));
          assertEquals(billing.checkout(c, store, sale), billing.checkout(c, store, sale));
          assertEquals(
              new BigDecimal("19.80"),
              jdbc.queryForObject("select total from sales", BigDecimal.class));
          var product = inv.catalog(c, store, "", true).getFirst();
          assertFalse(product.containsKey("cost"));
          assertEquals(3, product.get("stock"));
          assertThrows(
              ApiProblemException.class,
              () ->
                  billing.checkout(
                      c,
                      store,
                      new BillingService.Checkout(
                          UUID.randomUUID(),
                          "CASH",
                          null,
                          List.of(new BillingService.Item(prod, 4)))));
          assertEquals(1, db.list("select * from sales").size());
          assertEquals(2, inv.history(m, store).size());
          reports.expense(m, store, new ReportController.Expense(BigDecimal.ONE, "Power", today));
          assertEquals(
              new BigDecimal("15.00"),
              ((Map<?, ?>) reports.report(m, store, today, today).get("totals"))
                  .get("operating_profit"));
          assertEquals(1, reports.branches(a, today, today).size());
          assertThrows(ApiProblemException.class, () -> reports.forecast(c, store));
          assertEquals(1, reports.forecast(a, store).size());
          assertEquals("NO_DATA", reports.forecast(m, store).getFirst().get("model"));
          db.update("update sales set sold_at=current_date-1");
          assertEquals("WEIGHTED_AVERAGE", reports.forecast(m, store).getFirst().get("model"));
          db.update("update sales set sold_at=current_date-28");
          var forecast = reports.forecast(m, store).getFirst();
          assertEquals("LINEAR_TREND", forecast.get("model"));
          assertEquals(0, ((Number) forecast.get("next_week")).intValue());
          jdbc.execute("set local retailflow.synthetic='disposable'");
          jdbc.execute(dataset);
          var sim = (UUID) db.one("select id from stores where code='SIM-365'").get("id");
          assertEquals(
              10950,
              ((Number) db.one("select count(*) as n from sales where store_id=?", sim).get("n"))
                  .intValue());
          var perf = reports.view(m, sim, "performance");
          assertEquals(30, perf.size());
          assertTrue(perf.stream().allMatch(point -> point.get("holdout") != null));
          System.out.println("Synthetic example: " + perf.getFirst());
          assertFalse(reports.seasons(a, sim).isEmpty());
          var rules = new RecommendationController(db, reports, po);
          assertThrows(ApiProblemException.class, () -> rules.generate(a, sim));
          var recs = rules.generate(m, sim);
          assertEquals(30, rules.generate(m, sim).size());
          var action = new RecommendationController.Decision(vendorId, "Review");
          for (String kind : List.of("PRICE", "RESTOCK")) {
            var rec =
                recs.stream()
                    .filter(point -> kind.equals(point.get("kind")))
                    .findFirst()
                    .orElseThrow();
            var rid = (UUID) rec.get("id");
            assertThrows(
                ApiProblemException.class, () -> rules.decide(a, sim, rid, "approve", action));
            assertThrows(
                ApiProblemException.class, () -> rules.decide(m, sim, rid, "apply", action));
            rules.decide(m, sim, rid, "approve", action);
            assertEquals("APPLIED", rules.decide(m, sim, rid, "apply", action).get("state"));
            assertThrows(
                ApiProblemException.class, () -> rules.decide(m, sim, rid, "apply", action));
          }
          assertEquals(1, db.list("select id from purchase_orders where store_id=?", sim).size());
          assertEquals(30, rules.history(a, sim, 100).size());
          db.update("update organizations set settings=jsonb_build_object('aiEnabled',false)");
          assertThrows(ApiProblemException.class, () -> reports.forecast(m, store));
        });
  }
}
