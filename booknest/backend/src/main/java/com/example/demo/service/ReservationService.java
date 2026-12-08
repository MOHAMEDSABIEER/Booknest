package com.example.demo.service;

import com.example.demo.dto.HoldRequestDto;
import com.example.demo.dto.HoldResponseDto;
import com.example.demo.entity.BookHoldRequest;
import com.example.demo.entity.LibraryAccount;
import com.example.demo.entity.LibraryBook;
import com.example.demo.exception.BusinessValidationException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.BookHoldRequestRepository;
import com.example.demo.repository.LibraryAccountRepository;
import com.example.demo.repository.LibraryBookRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class ReservationService {

    private static final int MAX_ACTIVE_HOLDS = 2;

    private final BookHoldRequestRepository bookHoldRequestRepository;

    @Autowired
    private LibraryBookRepository libraryBookRepository;

    @Autowired
    private LibraryAccountRepository libraryAccountRepository;

    public ReservationService(BookHoldRequestRepository bookHoldRequestRepository) {
        this.bookHoldRequestRepository = bookHoldRequestRepository;
    }

    @Transactional
    public HoldResponseDto placeBookHold(HoldRequestDto dto) {
        LibraryBook book = libraryBookRepository.findById(dto.getBookId())
                .orElseThrow(() -> new ResourceNotFoundException("Target resource identifier not found in the library."));
        LibraryAccount account = libraryAccountRepository.findById(dto.getAccountId())
                .orElseThrow(() -> new ResourceNotFoundException("Target resource identifier not found in the library."));

        long activeHolds = bookHoldRequestRepository.countByLibraryAccountIdAndStatus(account.getId(), BookHoldRequest.HoldStatus.PENDING);
        if (activeHolds >= MAX_ACTIVE_HOLDS) {
            throw new BusinessValidationException("Hold limit exceeded: Patron currently holds maximum concurrent reservations (2).");
        }

        BookHoldRequest hold = new BookHoldRequest();
        hold.setLibraryBook(book);
        hold.setLibraryAccount(account);
        hold.setRequestDate(LocalDateTime.now());
        hold.setStatus(book.getAvailableCopies() > 0
                ? BookHoldRequest.HoldStatus.READY_FOR_PICKUP
                : BookHoldRequest.HoldStatus.PENDING);

        BookHoldRequest saved = bookHoldRequestRepository.save(hold);
        return toResponseDto(saved);
    }

    @Transactional
    public HoldResponseDto fulfillHoldRequest(Long holdId) {
        BookHoldRequest hold = bookHoldRequestRepository.findById(holdId)
                .orElseThrow(() -> new ResourceNotFoundException("Target resource identifier not found in the library."));

        LibraryBook book = hold.getLibraryBook();
        if (book != null && book.getAvailableCopies() > 0) {
            hold.setStatus(BookHoldRequest.HoldStatus.FULFILLED);
        } else {
            hold.setStatus(BookHoldRequest.HoldStatus.READY_FOR_PICKUP);
        }

        BookHoldRequest saved = bookHoldRequestRepository.save(hold);
        return toResponseDto(saved);
    }

    public Page<HoldResponseDto> getPatronHolds(Long accountId, Pageable pageable) {
        return bookHoldRequestRepository.findByLibraryAccountId(accountId, pageable).map(this::toResponseDto);
    }

    public Page<HoldResponseDto> getAllHolds(Pageable pageable) {
        return bookHoldRequestRepository.findAll(pageable).map(this::toResponseDto);
    }

    @Transactional
    public String cancelHold(Long holdId) {
        BookHoldRequest hold = bookHoldRequestRepository.findById(holdId)
                .orElseThrow(() -> new ResourceNotFoundException("Target resource identifier not found in the library."));
        bookHoldRequestRepository.delete(hold);
        return "BookHoldRequest deleted successfully.";
    }

    private HoldResponseDto toResponseDto(BookHoldRequest hold) {
        HoldResponseDto dto = new HoldResponseDto();
        dto.setId(hold.getId());
        if (hold.getLibraryBook() != null) {
            dto.setBookId(hold.getLibraryBook().getId());
            dto.setBookTitle(hold.getLibraryBook().getTitle());
        }
        if (hold.getLibraryAccount() != null) {
            dto.setAccountId(hold.getLibraryAccount().getId());
            dto.setAccountEmail(hold.getLibraryAccount().getEmail());
        }
        dto.setRequestDate(hold.getRequestDate());
        dto.setStatus(hold.getStatus() != null ? hold.getStatus().name() : null);
        return dto;
    }
}
