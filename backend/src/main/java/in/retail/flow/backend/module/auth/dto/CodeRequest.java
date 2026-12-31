package in.retail.flow.backend.module.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record CodeRequest(@NotBlank @Email String email) {}
