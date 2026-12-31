package in.retail.flow.backend.common.exceptions;

import in.retail.flow.backend.common.responses.ProblemCode;
import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class ApiProblemException extends RuntimeException {
  private final HttpStatus status;
  private final ProblemCode code;

  public ApiProblemException(HttpStatus status, ProblemCode code, String message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}
