package in.retail.flow.backend.module.retail;

import java.security.Principal;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
class AlertsController {
  private final RetailRepository db;

  @GetMapping("/api/notifications")
  List<Map<String, Object>> alerts(Principal p) {
    return db.list(
        "select * from alerts where recipient=? order by created_at desc limit 200",
        db.actor(p).id());
  }

  @PatchMapping("/api/notifications/{id}")
  Map<String, Object> read(Principal p, @PathVariable UUID id) {
    return db.one(
        "update alerts set read_at=now() where id=? and recipient=? returning *",
        id,
        db.actor(p).id());
  }
}
