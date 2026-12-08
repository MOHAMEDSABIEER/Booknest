package com.example.demo.repository;

import com.example.demo.entity.BookHoldRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface BookHoldRequestRepository extends JpaRepository<BookHoldRequest, Long> {

    Page<BookHoldRequest> findByLibraryAccountId(Long accountId, Pageable pageable);

    long countByLibraryAccountIdAndStatus(Long accountId, BookHoldRequest.HoldStatus status);

    @Query("SELECT h FROM BookHoldRequest h JOIN FETCH h.libraryBook JOIN FETCH h.libraryAccount WHERE h.id = :id")
    Optional<BookHoldRequest> findByIdWithDetails(@Param("id") Long id);
}
