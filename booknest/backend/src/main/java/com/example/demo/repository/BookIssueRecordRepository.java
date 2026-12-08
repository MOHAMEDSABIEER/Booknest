package com.example.demo.repository;

import com.example.demo.entity.BookIssueRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface BookIssueRecordRepository extends JpaRepository<BookIssueRecord, Long> {

    Page<BookIssueRecord> findByLibraryAccountId(Long accountId, Pageable pageable);

    @Query("SELECT COUNT(r) FROM BookIssueRecord r WHERE r.libraryAccount.id = :accountId AND r.status IN ('ISSUED', 'OVERDUE')")
    long countActiveCheckoutsByAccountId(@Param("accountId") Long accountId);

    @Query("SELECT r FROM BookIssueRecord r JOIN FETCH r.libraryBook JOIN FETCH r.libraryAccount WHERE r.id = :id")
    Optional<BookIssueRecord> findByIdWithDetails(@Param("id") Long id);
}
