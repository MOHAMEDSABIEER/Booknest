package com.example.demo.dto;

import jakarta.validation.constraints.NotNull;

public class IssueRequestDto {

    @NotNull(message = "Book id is mandatory")
    private Long bookId;

    @NotNull(message = "Account id is mandatory")
    private Long accountId;

    public IssueRequestDto() {
    }

    public Long getBookId() {
        return bookId;
    }

    public void setBookId(Long bookId) {
        this.bookId = bookId;
    }

    public Long getAccountId() {
        return accountId;
    }

    public void setAccountId(Long accountId) {
        this.accountId = accountId;
    }
}
