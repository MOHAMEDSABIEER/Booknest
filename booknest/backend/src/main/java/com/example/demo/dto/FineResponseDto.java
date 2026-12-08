package com.example.demo.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class FineResponseDto {

    private Long id;
    private Long issueRecordId;
    private Long accountId;
    private String accountEmail;
    private String bookTitle;
    private BigDecimal amount;
    private LocalDateTime paymentDate;
    private String paymentStatus;

    public FineResponseDto() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getIssueRecordId() {
        return issueRecordId;
    }

    public void setIssueRecordId(Long issueRecordId) {
        this.issueRecordId = issueRecordId;
    }

    public Long getAccountId() {
        return accountId;
    }

    public void setAccountId(Long accountId) {
        this.accountId = accountId;
    }

    public String getAccountEmail() {
        return accountEmail;
    }

    public void setAccountEmail(String accountEmail) {
        this.accountEmail = accountEmail;
    }

    public String getBookTitle() {
        return bookTitle;
    }

    public void setBookTitle(String bookTitle) {
        this.bookTitle = bookTitle;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public LocalDateTime getPaymentDate() {
        return paymentDate;
    }

    public void setPaymentDate(LocalDateTime paymentDate) {
        this.paymentDate = paymentDate;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }
}
