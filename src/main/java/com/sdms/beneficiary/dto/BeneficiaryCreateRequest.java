package com.sdms.beneficiary.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class BeneficiaryCreateRequest {

    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotBlank(message = "Aadhaar number is required")
    @Pattern(regexp = "\\d{12}", message = "Aadhaar number must be exactly 12 digits")
    private String aadhaarNumber;

    @Past(message = "Date of birth must be in the past")
    private LocalDate dateOfBirth;

    private String gender;

    @Pattern(regexp = "[6-9]\\d{9}", message = "Phone number must be a valid 10-digit number")
    @NotBlank
    private String phoneNumber;

    @Email(message = "Email must be a valid email address")
    private String email;

    private String address;

    @jakarta.validation.constraints.NotBlank(message = "Region is required")
    private String region;

    @jakarta.validation.constraints.NotNull(message = "Annual income is required")
    @jakarta.validation.constraints.PositiveOrZero(message = "Annual income cannot be negative")
    private BigDecimal annualIncome;

    @jakarta.validation.constraints.NotBlank(message = "Bank account number is required")
    @Pattern(regexp = "\\d{9,18}", message = "Account number must be 9 to 18 digits")
    private String bankAccountNumber;

    @jakarta.validation.constraints.NotBlank(message = "IFSC code is required")
    @Pattern(regexp = "[A-Z]{4}0[A-Z0-9]{6}", message = "Enter a valid IFSC code, like SBIN0001234")
    private String ifscCode;
}