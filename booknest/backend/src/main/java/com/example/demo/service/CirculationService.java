package com.example.demo.service;

import com.example.demo.dto.IssueRequestDto;
import com.example.demo.dto.IssueResponseDto;
import com.example.demo.entity.BookIssueRecord;
import com.example.demo.entity.FinePayment;
import com.example.demo.entity.LibraryAccount;
import com.example.demo.entity.LibraryBook;
import com.example.demo.exception.BusinessValidationException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.BookIssueRecordRepository;
import com.example.demo.repository.FinePaymentRepository;
import com.example.demo.repository.LibraryAccountRepository;
import com.example.demo.repository.LibraryBookRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

@Service
public class CirculationService {

    private static final int MAX_ACTIVE_CHECKOUTS = 3;
    private static final BigDecimal MAX_OUTSTANDING_FINE = BigDecimal.valueOf(10.00);
    private static final BigDecimal DAILY_FINE_RATE = BigDecimal.valueOf(1.50);
    private static final int LOAN_PERIOD_DAYS = 14;

    private final BookIssueRecordRepository bookIssueRecordRepository;
    private final LibraryBookRepository libraryBookRepository;
    private final LibraryAccountRepository libraryAccountRepository;
    private final FinePaymentRepository finePaymentRepository;

    public CirculationService(BookIssueRecordRepository bookIssueRecordRepository,
                               LibraryBookRepository libraryBookRepository,
                               LibraryAccountRepository libraryAccountRepository,
                               FinePaymentRepository finePaymentRepository) {
        this.bookIssueRecordRepository = bookIssueRecordRepository;
        this.libraryBookRepository = libraryBookRepository;
        this.libraryAccountRepository = libraryAccountRepository;
        this.finePaymentRepository = finePaymentRepository;
    }

    @Transactional
    public IssueResponseDto issueBookToPatron(IssueRequestDto dto) {
        LibraryBook book = libraryBookRepository.findById(dto.getBookId())
                .orElseThrow(() -> new ResourceNotFoundException("Target resource identifier not found in the library."));
        LibraryAccount account = libraryAccountRepository.findById(dto.getAccountId())
                .orElseThrow(() -> new ResourceNotFoundException("Target resource identifier not found in the library."));

        BigDecimal unpaid = finePaymentRepository.sumUnpaidFinesByAccountId(account.getId());
        if (unpaid != null && unpaid.compareTo(MAX_OUTSTANDING_FINE) >= 0) {
            throw new BusinessValidationException("Outstanding fine balance too high: settle existing fines before checking out further volumes.");
        }

        long activeCheckouts = bookIssueRecordRepository.countActiveCheckoutsByAccountId(account.getId());
        if (activeCheckouts >= MAX_ACTIVE_CHECKOUTS) {
            throw new BusinessValidationException("Borrow limit exceeded: Patron currently holds maximum concurrent checkouts (3). Please return existing volumes first.");
        }

        if (book.getAvailableCopies() <= 0) {
            throw new BusinessValidationException("No available copies remaining for this volume.");
        }

        book.setAvailableCopies(book.getAvailableCopies() - 1);
        libraryBookRepository.save(book);

        BookIssueRecord record = new BookIssueRecord();
        record.setLibraryBook(book);
        record.setLibraryAccount(account);
        record.setIssueDate(LocalDateTime.now());
        record.setDueDate(LocalDateTime.now().plusDays(LOAN_PERIOD_DAYS));
        record.setStatus(BookIssueRecord.IssueStatus.ISSUED);

        BookIssueRecord saved = bookIssueRecordRepository.save(record);
        return toResponseDto(saved);
    }

    @Transactional
    public IssueResponseDto processBookReturn(Long issueId) {
        BookIssueRecord record = bookIssueRecordRepository.findById(issueId)
                .orElseThrow(() -> new ResourceNotFoundException("Target resource identifier not found in the library."));

        LocalDateTime now = LocalDateTime.now();
        record.setReturnDate(now);

        if (now.isAfter(record.getDueDate())) {
            long overdueDays = ChronoUnit.DAYS.between(record.getDueDate(), now);
            BigDecimal fineAmount = DAILY_FINE_RATE.multiply(BigDecimal.valueOf(overdueDays));
            record.setFineAmount(fineAmount);
            record.setStatus(BookIssueRecord.IssueStatus.RETURNED);

            FinePayment fine = new FinePayment();
            fine.setBookIssueRecord(record);
            fine.setLibraryAccount(record.getLibraryAccount());
            fine.setAmount(fineAmount);
            fine.setPaymentStatus(FinePayment.PaymentStatus.PENDING);
            finePaymentRepository.save(fine);
        } else {
            record.setStatus(BookIssueRecord.IssueStatus.RETURNED);
        }

        LibraryBook book = record.getLibraryBook();
        if (book != null) {
            book.setAvailableCopies(book.getAvailableCopies() + 1);
            libraryBookRepository.save(book);
        }

        BookIssueRecord saved = bookIssueRecordRepository.save(record);
        return toResponseDto(saved);
    }

    public Page<IssueResponseDto> getPatronCirculationHistory(Long accountId, Pageable pageable) {
        return bookIssueRecordRepository.findByLibraryAccountId(accountId, pageable).map(this::toResponseDto);
    }

    public Page<IssueResponseDto> getAllCirculations(Pageable pageable) {
        return bookIssueRecordRepository.findAll(pageable).map(this::toResponseDto);
    }

    private IssueResponseDto toResponseDto(BookIssueRecord record) {
        IssueResponseDto dto = new IssueResponseDto();
        dto.setId(record.getId());
        if (record.getLibraryBook() != null) {
            dto.setBookId(record.getLibraryBook().getId());
            dto.setBookTitle(record.getLibraryBook().getTitle());
        }
        if (record.getLibraryAccount() != null) {
            dto.setAccountId(record.getLibraryAccount().getId());
            dto.setAccountEmail(record.getLibraryAccount().getEmail());
        }
        dto.setIssueDate(record.getIssueDate());
        dto.setDueDate(record.getDueDate());
        dto.setReturnDate(record.getReturnDate());
        dto.setStatus(record.getStatus() != null ? record.getStatus().name() : null);
        dto.setFineAmount(record.getFineAmount());
        return dto;
    }
}
