package in.retail.flow.backend.module.auth;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.RequestAttributeSecurityContextRepository;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.WebUtils;

/** Resolves the session cookie once per request and validates active account status. */
@RequiredArgsConstructor
public class SessionFilter extends OncePerRequestFilter {
  private final AuthService auth;
  private final RequestAttributeSecurityContextRepository contexts;

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain chain)
      throws ServletException, IOException {
    var cookie = WebUtils.getCookie(request, SessionCookies.SESSION);
    if (cookie != null) {
      auth.sessionAccount(cookie.getValue())
          .ifPresent(
              account -> {
                var context = SecurityContextHolder.createEmptyContext();
                context.setAuthentication(
                    UsernamePasswordAuthenticationToken.authenticated(
                        account.getEmailAddress(),
                        null,
                        AuthorityUtils.createAuthorityList("ROLE_" + account.getRole().name())));
                SecurityContextHolder.setContext(context);
                contexts.saveContext(context, request, response);
              });
    }
    chain.doFilter(request, response);
  }
}
