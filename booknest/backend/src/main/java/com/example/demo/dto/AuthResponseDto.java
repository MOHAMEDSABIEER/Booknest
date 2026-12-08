package com.example.demo.dto;

public class AuthResponseDto {

    private String token;
    private Long accountId;
    private String email;
    private String fullName;
    private String role;

    public AuthResponseDto() {
    }

    public AuthResponseDto(String token, Long accountId, String email, String fullName, String role) {
        this.token = token;
        this.accountId = accountId;
        this.email = email;
        this.fullName = fullName;
        this.role = role;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public Long getAccountId() {
        return accountId;
    }

    public void setAccountId(Long accountId) {
        this.accountId = accountId;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }
}
