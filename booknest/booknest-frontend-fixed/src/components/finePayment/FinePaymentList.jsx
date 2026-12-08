import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchAllFines,
  fetchPatronFines,
  fetchOutstandingTotal,
  setFinePage,
} from '../../store/slices/finePaymentSlice';
import EmptyState from '../common/EmptyState';
import FinePaymentForm from './FinePaymentForm';

const badgeClass = { PENDING: 'amber', PAID: 'green', WAIVED: 'gray' };

// Purpose: Unified financial ledger.
// Heading: "Library Financial Penalty Ledger" (Staff) or "Personal Fine Liabilities" (Patron).
export default function FinePaymentList() {
  const dispatch = useDispatch();
  const { items, loading, currentPage, totalPages, unpaidTotal } = useSelector((s) => s.finePayment);
  const { role, accountId } = useSelector((s) => s.auth);
  const isStaff = role === 'LIBRARIAN_STAFF' || role === 'CHIEF_LIBRARIAN';
  const [selectedFine, setSelectedFine] = useState(null);

  useEffect(() => {
    if (isStaff) {
      dispatch(fetchAllFines({ page: currentPage, size: 8 }));
    } else {
      dispatch(fetchPatronFines({ accountId, page: currentPage, size: 8 }));
      dispatch(fetchOutstandingTotal(accountId));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, isStaff, accountId]);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{isStaff ? 'Library Financial Penalty Ledger' : 'Personal Fine Liabilities'}</h1>
          {!isStaff && (
            <p className="page-subtitle">Outstanding balance: ${Number(unpaidTotal || 0).toFixed(2)}</p>
          )}
        </div>
      </div>

      {!loading && items.length === 0 ? (
        <EmptyState icon="💳" title="No fine records" message="Overdue penalties will be listed here." />
      ) : (
        <div className="table-wrap">
          <table className="data-table" data-testid="fine-payment-table">
            <thead>
              <tr>
                <th>Ledger ID</th>
                <th>Overdue Book Title</th>
                <th>Target Patron Account</th>
                <th>Penalty Assessment</th>
                <th>Settlement Timestamp</th>
                <th>Payment Status</th>
                <th>Ledger Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((fine) => (
                <tr key={fine.id}>
                  <td>#{fine.id}</td>
                  <td>{fine.bookTitle || `Issue #${fine.issueRecordId}`}</td>
                  <td>{fine.accountEmail}</td>
                  <td>${Number(fine.amount).toFixed(2)}</td>
                  <td>{fine.paymentDate ? new Date(fine.paymentDate).toLocaleDateString() : '—'}</td>
                  <td>
                    <span className={`badge ${badgeClass[fine.paymentStatus] || 'gray'}`}>{fine.paymentStatus}</span>
                  </td>
                  <td>
                    {fine.paymentStatus === 'PENDING' ? (
                      <button className="btn btn-accent" onClick={() => setSelectedFine(fine)}>
                        Settle
                      </button>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={currentPage === 0} onClick={() => dispatch(setFinePage(currentPage - 1))}>
            Prev
          </button>
          <span>
            Page {currentPage + 1} of {totalPages}
          </span>
          <button disabled={currentPage + 1 >= totalPages} onClick={() => dispatch(setFinePage(currentPage + 1))}>
            Next
          </button>
        </div>
      )}

      {selectedFine && (
        <FinePaymentForm fine={selectedFine} isStaff={isStaff} onClose={() => setSelectedFine(null)} />
      )}
    </div>
  );
}
