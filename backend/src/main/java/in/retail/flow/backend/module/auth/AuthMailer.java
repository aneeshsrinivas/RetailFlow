package in.retail.flow.backend.module.auth;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AuthMailer {
  private final JavaMailSender mailSender;

  @Value("${retailflow.auth.mail-from:sign-in@retailflow.test}")
  private String from;

  public void sendOneTimeCodeEmail(String to, String code) {
    SimpleMailMessage msg = new SimpleMailMessage();
    msg.setFrom(from);
    msg.setTo(to);
    msg.setSubject("Your RetailFlow sign-in code");
    msg.setText(
        "Your RetailFlow one-time verification code is: "
            + code
            + "\n\nThis code expires in 10 minutes.");
    mailSender.send(msg);
  }
}
