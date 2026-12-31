package in.retail.flow.backend.module.auth;

import in.retail.flow.backend.common.responses.ProblemCode;
import in.retail.flow.backend.common.responses.ProblemResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AnonymousAuthenticationFilter;
import org.springframework.security.web.context.RequestAttributeSecurityContextRepository;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.security.web.util.matcher.OrRequestMatcher;
import tools.jackson.databind.ObjectMapper;

@Configuration(proxyBeanMethods = false)
@EnableWebSecurity
public class SecurityConfig {
  @Bean
  SessionCookies sessionCookies(
      @Value("${retailflow.auth.secure-cookie:true}") boolean secureCookie) {
    return new SessionCookies(secureCookie);
  }

  @Bean
  @Order(1)
  SecurityFilterChain apiSecurity(
      HttpSecurity http, AuthService auth, ObjectMapper mapper, SessionCookies cookies)
      throws Exception {
    var contexts = new RequestAttributeSecurityContextRepository();
    var paths = PathPatternRequestMatcher.withDefaults();
    var csrf = new CookieCsrfTokenRepository();
    csrf.setCookieCustomizer(cookie -> cookie.secure(cookies.secure()).sameSite("Lax").path("/"));

    return http.securityMatcher(
            new OrRequestMatcher(
                paths.matcher("/api/auth/**"),
                paths.matcher("/api/admin/**"),
                paths.matcher("/api/manager/**"),
                paths.matcher("/api/cashier/**"),
                paths.matcher("/api/supplier/**"),
                paths.matcher("/api/intelligence/**"),
                paths.matcher(CsrfController.PATH)))
        .sessionManagement(
            session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .requestCache(AbstractHttpConfigurer::disable)
        .logout(AbstractHttpConfigurer::disable)
        .csrf(config -> config.csrfTokenRepository(csrf))
        .securityContext(config -> config.securityContextRepository(contexts))
        .addFilterBefore(new SessionFilter(auth, contexts), AnonymousAuthenticationFilter.class)
        .exceptionHandling(
            errors ->
                errors
                    .authenticationEntryPoint(
                        (request, response, exception) ->
                            problem(
                                mapper,
                                request,
                                response,
                                HttpStatus.UNAUTHORIZED,
                                "Sign-in is required."))
                    .accessDeniedHandler(
                        (request, response, exception) ->
                            problem(
                                mapper, request, response, HttpStatus.FORBIDDEN, "Access denied.")))
        .authorizeHttpRequests(
            requests ->
                requests
                    .requestMatchers(HttpMethod.GET, CsrfController.PATH)
                    .permitAll()
                    .requestMatchers(
                        HttpMethod.POST, "/api/auth/code", "/api/auth/verify", "/api/auth/sign-out")
                    .permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/auth/session")
                    .authenticated()
                    .requestMatchers("/api/admin/**")
                    .hasRole("ADMIN")
                    .requestMatchers("/api/manager/**")
                    .hasRole("MANAGER")
                    .requestMatchers("/api/cashier/**")
                    .hasRole("CASHIER")
                    .requestMatchers("/api/supplier/**")
                    .hasRole("SUPPLIER")
                    .requestMatchers("/api/intelligence/**")
                    .hasAnyRole("ADMIN", "MANAGER")
                    .anyRequest()
                    .denyAll())
        .build();
  }

  @Bean
  SecurityFilterChain docsAndPublicRoutes(HttpSecurity http) throws Exception {
    return http.csrf(AbstractHttpConfigurer::disable)
        .logout(AbstractHttpConfigurer::disable)
        .authorizeHttpRequests(requests -> requests.anyRequest().permitAll())
        .build();
  }

  private static void problem(
      ObjectMapper mapper,
      HttpServletRequest request,
      HttpServletResponse response,
      HttpStatus status,
      String detail)
      throws IOException {
    response.setStatus(status.value());
    response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
    mapper.writeValue(
        response.getOutputStream(),
        new ProblemResponse(
            status.getReasonPhrase(),
            status.value(),
            detail,
            request.getRequestURI(),
            ProblemCode.resolve(status, null)));
  }
}
