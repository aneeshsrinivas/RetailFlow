package in.retail.flow.backend.module.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class OtpEncoderTest {
  private static final String SECRET = "0123456789abcdef0123456789abcdef";

  @Test
  void encodesDeterministicallyForSameEmailVersionAndCode() {
    OtpEncoder encoder = new OtpEncoder(SECRET);
    String first = encoder.encode("admin@retailflow.test", 0L, "123456");
    String second = encoder.encode("admin@retailflow.test", 0L, "123456");
    assertThat(first).isEqualTo(second).hasSize(64);
  }

  @Test
  void changingAccessVersionInvalidatesDigest() {
    OtpEncoder encoder = new OtpEncoder(SECRET);
    String v0 = encoder.encode("admin@retailflow.test", 0L, "123456");
    String v1 = encoder.encode("admin@retailflow.test", 1L, "123456");
    assertThat(v0).isNotEqualTo(v1);
  }

  @Test
  void rejectsShortSecret() {
    OtpEncoder encoder = new OtpEncoder("too-short");
    assertThatThrownBy(() -> encoder.encode("admin@retailflow.test", 0L, "123456"))
        .isInstanceOf(IllegalStateException.class);
  }
}
