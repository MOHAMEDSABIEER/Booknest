package com.example.demo.service;

import com.example.demo.dto.FineResponseDto;
import com.example.demo.entity.FinePayment;
import com.example.demo.exception.BusinessValidationException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.FinePaymentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
public class FineService {

    private final FinePaymentRepository finePaymentRepository;

    public FineService(FinePaymentRepository finePaymentRepository) {
        this.finePaymentRepository = finePaymentRepository;
    }

    @Transactional
    public FineResponseDto settleFinePayment(Long fineId) {
        FinePayment fine = finePaymentRepository.findById(fineId)
                .orElseThrow(() -> new ResourceNotFoundException("Target resource identifier not found in the library."));

        if (fine.getPaymentStatus() != FinePayment.PaymentStatus.PENDING) {
            throw new BusinessValidationException("Fine payment is not in a pending state and cannot be settled.");
        }

        fine.setPaymentStatus(FinePayment.PaymentStatus.PAID);
        fine.setPaymentDate(LocalDateTime.now());

        FinePayment saved = finePaymentRepository.save(fine);
        return toResponseDto(saved);
    }

    @Transactional
    public FineResponseDto waiveFineRecord(Long fineId) {
        FinePayment fine = finePaymentRepository.findById(fineId)
                .orElseThrow(() -> new ResourceNotFoundException("Target resource identifier not found in the library."));

        fine.setPaymentStatus(FinePayment.PaymentStatus.WAIVED);
        fine.setPaymentDate(LocalDateTime.now());

        FinePayment saved = finePaymentRepository.save(fine);
        return toResponseDto(saved);
    }

    public BigDecimal calculateUnpaidTotal(Long accountId) {
        BigDecimal total = finePaymentRepository.sumUnpaidFinesByAccountId(accountId);
        return total != null ? total : BigDecimal.ZERO;
    }

    public Page<FineResponseDto> getPatronFines(Long accountId, Pageable pageable) {
        return finePaymentRepository.findByLibraryAccountId(accountId, pageable).map(this::toResponseDto);
    }

    public Page<FineResponseDto> getAllFines(Pageable pageable) {
        return finePaymentRepository.findAll(pageable).map(this::toResponseDto);
    }

    private FineResponseDto toResponseDto(FinePayment fine) {
        FineResponseDto dto = new FineResponseDto();
        dto.setId(fine.getId());
        if (fine.getBookIssueRecord() != null) {
            dto.setIssueRecordId(fine.getBookIssueRecord().getId());
            if (fine.getBookIssueRecord().getLibraryBook() != null) {
                dto.setBookTitle(fine.getBookIssueRecord().getLibraryBook().getTitle());
            }
        }
        if (fine.getLibraryAccount() != null) {
            dto.setAccountId(fine.getLibraryAccount().getId());
            dto.setAccountEmail(fine.getLibraryAccount().getEmail());
        }
        dto.setAmount(fine.getAmount());
        dto.setPaymentDate(fine.getPaymentDate());
        dto.setPaymentStatus(fine.getPaymentStatus() != null ? fine.getPaymentStatus().name() : null);
        return dto;
    }
}
