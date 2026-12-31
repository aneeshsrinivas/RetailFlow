package in.retail.flow.backend.common.responses;

public record ProblemResponse(
    String title, int status, String detail, String instance, ProblemCode code) {}
