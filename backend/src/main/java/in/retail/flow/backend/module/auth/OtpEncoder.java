package in.retail.flow.backend.module.auth;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class OtpEncoder {
  private final byte[] secret;

  public OtpEncoder(@Value("${retailflow.auth.otp-secret:}") String secret) {
    this.secret = secret.getBytes(StandardCharsets.UTF_8);
  }

  /**
   * Binds the code to normalized email and current access version using HMAC-SHA256. Changing
   * accessVersion invalidates all outstanding OTP codes.
   */
  public String encode(String email, long version, String code) {
    if (secret.length < 32) {
      throw new IllegalStateException(
          "RETAILFLOW_OTP_SECRET must be configured with at least 32 bytes.");
    }
    try {
      Mac mac = Mac.getInstance("HmacSHA256");
      mac.init(new SecretKeySpec(secret, mac.getAlgorithm()));
      String input = "SIGN_IN:" + version + ":" + email + ":" + code;
      byte[] digest = mac.doFinal(input.getBytes(StandardCharsets.UTF_8));
      return HexFormat.of().formatHex(digest);
    } catch (GeneralSecurityException ex) {
      throw new IllegalStateException("Could not hash the sign-in code.", ex);
    }
  }
}
