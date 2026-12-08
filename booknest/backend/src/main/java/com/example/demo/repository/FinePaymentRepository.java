package com.example.demo.repository;

import com.example.demo.entity.FinePayment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;

public interface FinePaymentRepository extends JpaRepository<FinePayment, Long> {

    Page<FinePayment> findByLibraryAccountId(Long accountId, Pageable pageable);

    @Query("SELECT COALESCE(SUM(f.amount), 0) FROM FinePayment f WHERE f.libraryAccount.id = :accountId AND f.paymentStatus = 'PENDING'")
    BigDecimal sumUnpaidFinesByAccountId(@Param("accountId") Long accountId);
}
