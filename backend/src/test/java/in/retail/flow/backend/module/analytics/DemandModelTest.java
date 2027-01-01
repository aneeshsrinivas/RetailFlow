package in.retail.flow.backend.module.analytics;

import static org.junit.jupiter.api.Assertions.*;

import java.util.*;
import org.junit.jupiter.api.Test;

class DemandModelTest {
  @Test
  void holdoutCannotInfluenceSelection() {
    double[] weekly = new double[32];
    for (int n = 0; n < 32; n++) weekly[n] = 3 * n + 10;
    var result = DemandModel.fit(weekly);
    assertEquals(106, result.units());
    assertEquals(0.0, result.holdout().mae());
    Arrays.fill(weekly, 28, 32, 0);
    var changed = DemandModel.fit(weekly);
    assertEquals(result.validation(), changed.validation());
    assertEquals(result.method(), changed.method());
    assertTrue(changed.holdout().mae() > 0);
  }

  @Test
  void alternatingWeeksUseLaggedDemand() {
    double[] weekly = new double[52];
    for (int n = 0; n < 52; n++) weekly[n] = n % 2 == 0 ? 5 : 60;
    var result = DemandModel.fit(weekly);
    assertEquals(DemandModel.Method.AUTOREGRESSION, result.method());
    assertEquals(5, result.units());
    assertEquals(0.0, result.holdout().rmse());
  }
}
