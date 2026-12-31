package com.sdms.auth.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class RegisterRequest {

    // Login fields
    @NotBlank(message = "Username is required")
    private String username;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    // Shared + Beneficiary fields
    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotBlank(message = "Aadhaar number is required")
    @Pattern(regexp = "\\d{12}", message = "Aadhaar number must be exactly 12 digits")
    private String aadhaarNumber;

    @NotNull(message = "Date of birth is required")
    private LocalDate dateOfBirth;

    private String gender;

    private String phoneNumber;

    @Email(message = "Email must be valid")
    private String email;

    private String address;

    @NotBlank(message = "Region is required")
    private String region;

    @NotNull(message = "Annual income is required")
    @PositiveOrZero(message = "Annual income cannot be negative")
    private BigDecimal annualIncome;

    @NotBlank(message = "Bank account number is required")
    @Pattern(regexp = "\\d{9,18}", message = "Account number must be 9 to 18 digits")
    private String bankAccountNumber;

    @NotBlank(message = "IFSC code is required")
    @Pattern(regexp = "[A-Z]{4}0[A-Z0-9]{6}", message = "Enter a valid IFSC code, like SBIN0001234")
    private String ifscCode;
}