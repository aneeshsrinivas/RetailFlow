package in.retail.flow.backend.common.responses;

import in.retail.flow.backend.common.exceptions.ApiProblemException;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {
  @ExceptionHandler(org.springframework.dao.DataIntegrityViolationException.class)
  ResponseEntity<ProblemResponse> conflict(Exception ex, HttpServletRequest request) {
    return handleProblem(
        new ApiProblemException(
            HttpStatus.CONFLICT, ProblemCode.CONFLICT, "Duplicate entry or invalid relationship."),
        request);
  }

  @ExceptionHandler(ApiProblemException.class)
  ResponseEntity<ProblemResponse> handleProblem(
      ApiProblemException ex, HttpServletRequest request) {
    return ResponseEntity.status(ex.getStatus())
        .contentType(MediaType.APPLICATION_PROBLEM_JSON)
        .body(
            new ProblemResponse(
                ex.getStatus().getReasonPhrase(),
                ex.getStatus().value(),
                ex.getMessage(),
                request.getRequestURI(),
                ProblemCode.resolve(ex.getStatus(), ex.getCode())));
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  ResponseEntity<ProblemResponse> handleValidation(
      MethodArgumentNotValidException ex, HttpServletRequest request) {
    String detail =
        ex.getBindingResult().getFieldErrors().stream()
            .findFirst()
            .map(err -> err.getField() + ": " + err.getDefaultMessage())
            .orElse("Validation failed.");
    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
        .contentType(MediaType.APPLICATION_PROBLEM_JSON)
        .body(
            new ProblemResponse(
                HttpStatus.BAD_REQUEST.getReasonPhrase(),
                HttpStatus.BAD_REQUEST.value(),
                detail,
                request.getRequestURI(),
                ProblemCode.BAD_REQUEST));
  }
}
