package in.retail.flow.backend.common.responses;

import org.springframework.http.HttpStatus;

public enum ProblemCode {
  BAD_REQUEST,
  UNAUTHORIZED,
  FORBIDDEN,
  NOT_FOUND,
  CONFLICT,
  TOO_MANY_REQUESTS,
  INTERNAL_ERROR;

  public static ProblemCode resolve(HttpStatus status, ProblemCode explicit) {
    if (explicit != null) return explicit;
    return switch (status) {
      case BAD_REQUEST -> BAD_REQUEST;
      case UNAUTHORIZED -> UNAUTHORIZED;
      case FORBIDDEN -> FORBIDDEN;
      case NOT_FOUND -> NOT_FOUND;
      case CONFLICT -> CONFLICT;
      case TOO_MANY_REQUESTS -> TOO_MANY_REQUESTS;
      default -> INTERNAL_ERROR;
    };
  }
}
