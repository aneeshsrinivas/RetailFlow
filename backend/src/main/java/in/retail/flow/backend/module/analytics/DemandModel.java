package in.retail.flow.backend.module.analytics;

import java.util.*;

/** Weekly quantities, oldest first. Every training prefix excludes the target week. */
final class DemandModel {
  enum Method {
    WEIGHTED_AVERAGE,
    LINEAR_TREND,
    AUTOREGRESSION
  }

  record Score(double mae, double rmse, int weeks) {}

  record Result(Method method, long units, Map<Method, Score> validation, Score holdout) {}

  static long predict(double[] y, int n, Method method) {
    double value;
    if (method == Method.WEIGHTED_AVERAGE) {
      double prior = 0;
      for (int i = Math.max(0, n - 4); i < n - 1; i++) prior += y[i];
      value = .6 * y[n - 1] + .4 * prior / 3;
    } else {
      boolean ar = method == Method.AUTOREGRESSION;
      int start = ar ? 1 : 0;
      double xMean = 0, yMean = 0;
      for (int i = start; i < n; i++) {
        xMean += ar ? y[i - 1] : i;
        yMean += y[i];
      }
      xMean /= n - start;
      yMean /= n - start;
      double cov = 0, variance = 0;
      for (int i = start; i < n; i++) {
        double dx = (ar ? y[i - 1] : i) - xMean;
        cov += dx * (y[i] - yMean);
        variance += dx * dx;
      }
      value = yMean + (variance == 0 ? 0 : cov / variance) * ((ar ? y[n - 1] : n) - xMean);
    }
    return Math.max(0, (long) Math.ceil(value - 1e-9));
  }

  static Score evaluate(double[] y, Method m, int start, int end) {
    double abs = 0, squared = 0;
    for (int i = start; i < end; i++) {
      double error = predict(y, i, m) - y[i];
      abs += Math.abs(error);
      squared += error * error;
    }
    return new Score(abs / (end - start), Math.sqrt(squared / (end - start)), end - start);
  }

  static Result fit(double[] y) {
    int n = y.length;
    if (n == 0) throw new IllegalArgumentException("Empty series");
    Method best = n < 4 ? Method.WEIGHTED_AVERAGE : Method.LINEAR_TREND;
    var scores = new EnumMap<Method, Score>(Method.class);
    Score holdout = null;
    if (n >= 16) {
      for (var m : Method.values()) scores.put(m, evaluate(y, m, Math.max(8, n - 16), n - 4));
      best = Collections.min(scores.keySet(), Comparator.comparingDouble(m -> scores.get(m).mae()));
      holdout = evaluate(y, best, n - 4, n);
    }
    return new Result(best, predict(y, n, best), scores, holdout);
  }
}
