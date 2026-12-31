package in.retail.flow.backend.module.auth;

import in.retail.flow.backend.common.exceptions.ApiProblemException;
import in.retail.flow.backend.common.responses.ProblemCode;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class RequestLimits {
  private final StringRedisTemplate redis;
  private static final DefaultRedisScript<Long> COUNT =
      new DefaultRedisScript<>(
          "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],600) end;"
              + " return n",
          Long.class);

  public void check(String purpose, String email, int max) {
    Long count =
        redis.execute(
            COUNT, List.of("retailflow:limits:" + purpose + ":" + AuthService.normalize(email)));
    if (count == null || count > max)
      throw new ApiProblemException(
          HttpStatus.TOO_MANY_REQUESTS, ProblemCode.TOO_MANY_REQUESTS, "Please try again later.");
  }
}
