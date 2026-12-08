package com.example.demo.controller;

import com.example.demo.dto.IssueRequestDto;
import com.example.demo.dto.IssueResponseDto;
import com.example.demo.service.CirculationService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/circulation")
public class CirculationController {

    private final CirculationService circulationService;

    public CirculationController(CirculationService circulationService) {
        this.circulationService = circulationService;
    }

    @PostMapping("/issue")
    @PreAuthorize("hasAnyRole('LIBRARIAN_STAFF','CHIEF_LIBRARIAN')")
    public ResponseEntity<IssueResponseDto> issueBook(@Valid @RequestBody IssueRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(circulationService.issueBookToPatron(dto));
    }

    @PostMapping("/return/{issueId}")
    @PreAuthorize("hasAnyRole('LIBRARIAN_STAFF','CHIEF_LIBRARIAN')")
    public ResponseEntity<IssueResponseDto> returnBook(@PathVariable Long issueId) {
        return ResponseEntity.ok(circulationService.processBookReturn(issueId));
    }

    @GetMapping("/history/{accountId}")
    @PreAuthorize("hasAnyRole('LIBRARY_PATRON','LIBRARIAN_STAFF','CHIEF_LIBRARIAN')")
    public ResponseEntity<Page<IssueResponseDto>> getPatronHistory(@PathVariable Long accountId, Pageable pageable) {
        return ResponseEntity.ok(circulationService.getPatronCirculationHistory(accountId, pageable));
    }

    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('LIBRARIAN_STAFF','CHIEF_LIBRARIAN')")
    public ResponseEntity<Page<IssueResponseDto>> getAllCirculations(Pageable pageable) {
        return ResponseEntity.ok(circulationService.getAllCirculations(pageable));
    }
}
