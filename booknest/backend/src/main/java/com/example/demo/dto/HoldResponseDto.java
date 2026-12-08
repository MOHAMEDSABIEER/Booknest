package com.example.demo.dto;

import java.time.LocalDateTime;

public class HoldResponseDto {

    private Long id;
    private Long bookId;
    private String bookTitle;
    private Long accountId;
    private String accountEmail;
    private LocalDateTime requestDate;
    private LocalDateTime holdExpiryDate;
    private String status;

    public HoldResponseDto() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getBookId() {
        return bookId;
    }

    public void setBookId(Long bookId) {
        this.bookId = bookId;
    }

    public String getBookTitle() {
        return bookTitle;
    }

    public void setBookTitle(String bookTitle) {
        this.bookTitle = bookTitle;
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

    public LocalDateTime getRequestDate() {
        return requestDate;
    }

    public void setRequestDate(LocalDateTime requestDate) {
        this.requestDate = requestDate;
    }

    public LocalDateTime getHoldExpiryDate() {
        return holdExpiryDate;
    }

    public void setHoldExpiryDate(LocalDateTime holdExpiryDate) {
        this.holdExpiryDate = holdExpiryDate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
