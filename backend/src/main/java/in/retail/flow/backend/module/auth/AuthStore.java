package in.retail.flow.backend.module.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Supplier;
import org.jspecify.annotations.Nullable;
import org.springframework.data.redis.connection.DefaultStringRedisConnection;
import org.springframework.data.redis.core.RedisCallback;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

/** Stores temporary OTP digests and 8-hour sessions in Redis. */
@Component
public class AuthStore {
  public static final Duration CODE_LIFETIME = Duration.ofMinutes(10);
  private static final String PREFIX = "retailflow:{auth}:";

  private final StringRedisTemplate redis;

  public AuthStore(StringRedisTemplate redis) {
    this.redis = redis;
  }

  public void saveCode(String email, String digest) {
    redis.opsForValue().set(codeKey(email), digest, CODE_LIFETIME);
  }

  public boolean redeemCode(
      String email,
      String expectedDigest,
      long version,
      String token,
      @Nullable String previousToken,
      Supplier<String> accountId) {
    String codeKey = codeKey(email);
    String sessionKey = sessionKey(token);

    Boolean verified =
        redis.execute(
            (RedisCallback<Boolean>)
                connection -> {
                  // Spring Data Redis manages and closes the underlying connection after execute().
                  @SuppressWarnings("resource")
                  var commands = new DefaultStringRedisConnection(connection);
                  commands.watch(codeKey.getBytes(StandardCharsets.UTF_8));
                  String storedDigest = commands.get(codeKey);
                  if (storedDigest == null
                      || !MessageDigest.isEqual(
                          storedDigest.getBytes(StandardCharsets.US_ASCII),
                          expectedDigest.getBytes(StandardCharsets.US_ASCII))) {
                    commands.unwatch();
                    return false;
                  }

                  String identity;
                  try {
                    identity = accountId.get();
                  } catch (RuntimeException ex) {
                    commands.unwatch();
                    throw ex;
                  }

                  commands.multi();
                  commands.hSet(sessionKey, "accountId", identity);
                  commands.hSet(sessionKey, "issuedAt", java.time.Instant.now().toString());
                  commands.hSet(sessionKey, "version", Long.toString(version));
                  commands.expire(sessionKey, AuthService.SESSION_LIFETIME.toSeconds());
                  if (validToken(previousToken) && !token.equals(previousToken)) {
                    commands.del(sessionKey(previousToken));
                  }
                  commands.del(codeKey);
                  List<Object> results = commands.exec();
                  return results != null && !results.isEmpty();
                });

    return Boolean.TRUE.equals(verified);
  }

  public Optional<Map<String, String>> findSession(@Nullable String token) {
    if (!validToken(token)) return Optional.empty();
    var fields = redis.<String, String>opsForHash().entries(sessionKey(token));
    if (!fields.containsKey("accountId") || !fields.containsKey("version")) {
      return Optional.empty();
    }
    return Optional.of(fields);
  }

  public void deleteSession(@Nullable String token) {
    if (validToken(token)) {
      redis.delete(sessionKey(token));
    }
  }

  private static boolean validToken(@Nullable String token) {
    return token != null && token.matches("[A-Za-z0-9_-]{43}");
  }

  private static String codeKey(String email) {
    return PREFIX + "code:SIGN_IN:" + email;
  }

  private static String sessionKey(String token) {
    return PREFIX + "sessions:" + token;
  }
}
