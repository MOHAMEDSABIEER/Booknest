package com.example.demo.controller;

import com.example.demo.dto.HoldRequestDto;
import com.example.demo.dto.HoldResponseDto;
import com.example.demo.service.ReservationService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    private final ReservationService reservationService;

    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    @PostMapping("/hold")
    @PreAuthorize("hasAnyRole('LIBRARY_PATRON','LIBRARIAN_STAFF','CHIEF_LIBRARIAN')")
    public ResponseEntity<HoldResponseDto> placeHold(@Valid @RequestBody HoldRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(reservationService.placeBookHold(dto));
    }

    @PutMapping("/{holdId}/fulfill")
    @PreAuthorize("hasAnyRole('LIBRARIAN_STAFF','CHIEF_LIBRARIAN')")
    public ResponseEntity<HoldResponseDto> fulfillHold(@PathVariable Long holdId) {
        return ResponseEntity.ok(reservationService.fulfillHoldRequest(holdId));
    }

    @GetMapping("/patron/{accountId}")
    @PreAuthorize("hasAnyRole('LIBRARY_PATRON','LIBRARIAN_STAFF','CHIEF_LIBRARIAN')")
    public ResponseEntity<Page<HoldResponseDto>> getPatronHolds(@PathVariable Long accountId, Pageable pageable) {
        return ResponseEntity.ok(reservationService.getPatronHolds(accountId, pageable));
    }

    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('LIBRARIAN_STAFF','CHIEF_LIBRARIAN')")
    public ResponseEntity<Page<HoldResponseDto>> getAllHolds(Pageable pageable) {
        return ResponseEntity.ok(reservationService.getAllHolds(pageable));
    }

    @DeleteMapping("/{holdId}")
    @PreAuthorize("hasAnyRole('LIBRARY_PATRON','LIBRARIAN_STAFF','CHIEF_LIBRARIAN')")
    public ResponseEntity<String> cancelHold(@PathVariable Long holdId) {
        return ResponseEntity.ok(reservationService.cancelHold(holdId));
    }
}
