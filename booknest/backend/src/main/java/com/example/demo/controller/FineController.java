package com.example.demo.controller;

import com.example.demo.dto.FineResponseDto;
import com.example.demo.service.FineService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/fines")
public class FineController {

    private final FineService fineService;

    public FineController(FineService fineService) {
        this.fineService = fineService;
    }

    @PutMapping("/{fineId}/pay")
    @PreAuthorize("hasAnyRole('LIBRARY_PATRON','LIBRARIAN_STAFF','CHIEF_LIBRARIAN')")
    public ResponseEntity<FineResponseDto> payFine(@PathVariable Long fineId) {
        return ResponseEntity.ok(fineService.settleFinePayment(fineId));
    }

    @PutMapping("/{fineId}/waive")
    @PreAuthorize("hasAnyRole('LIBRARIAN_STAFF','CHIEF_LIBRARIAN')")
    public ResponseEntity<FineResponseDto> waiveFine(@PathVariable Long fineId) {
        return ResponseEntity.ok(fineService.waiveFineRecord(fineId));
    }

    @GetMapping("/total/{accountId}")
    @PreAuthorize("hasAnyRole('LIBRARY_PATRON','LIBRARIAN_STAFF','CHIEF_LIBRARIAN')")
    public ResponseEntity<Map<String, BigDecimal>> getUnpaidTotal(@PathVariable Long accountId) {
        return ResponseEntity.ok(Map.of("unpaidTotal", fineService.calculateUnpaidTotal(accountId)));
    }

    @GetMapping("/patron/{accountId}")
    @PreAuthorize("hasAnyRole('LIBRARY_PATRON','LIBRARIAN_STAFF','CHIEF_LIBRARIAN')")
    public ResponseEntity<Page<FineResponseDto>> getPatronFines(@PathVariable Long accountId, Pageable pageable) {
        return ResponseEntity.ok(fineService.getPatronFines(accountId, pageable));
    }

    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('LIBRARIAN_STAFF','CHIEF_LIBRARIAN')")
    public ResponseEntity<Page<FineResponseDto>> getAllFines(Pageable pageable) {
        return ResponseEntity.ok(fineService.getAllFines(pageable));
    }
}
