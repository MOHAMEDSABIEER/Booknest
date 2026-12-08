import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchAllHolds,
  fetchPatronHolds,
  fulfillHold,
  cancelHold,
  setHoldPage,
} from '../../store/slices/bookHoldRequestSlice';
import EmptyState from '../common/EmptyState';
import BookHoldRequestForm from './BookHoldRequestForm';

const badgeClass = {
  PENDING: 'amber',
  READY_FOR_PICKUP: 'blue',
  FULFILLED: 'green',
  CANCELLED: 'gray',
};

// Purpose: Dashboard for managing hold queues.
// Heading: "Master Hold Reservation Queues" (Staff) or "Personal Line Placements" (Patron).
// Action: "Fulfill Hold" (Staff only).
export default function BookHoldRequestList() {
  const dispatch = useDispatch();
  const { items, loading, currentPage, totalPages } = useSelector((s) => s.bookHoldRequest);
  const { role, accountId } = useSelector((s) => s.auth);
  const isStaff = role === 'LIBRARIAN_STAFF' || role === 'CHIEF_LIBRARIAN';
  const [showHoldModal, setShowHoldModal] = useState(false);

  useEffect(() => {
    if (isStaff) {
      dispatch(fetchAllHolds({ page: currentPage, size: 8 }));
    } else {
      dispatch(fetchPatronHolds({ accountId, page: currentPage, size: 8 }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, isStaff, accountId]);

  const handleFulfill = (hold) => dispatch(fulfillHold(hold.id));

  const handleCancel = (hold) => {
    const confirmed = window.confirm('Cancel this hold request?');
    if (confirmed) dispatch(cancelHold(hold.id));
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>{isStaff ? 'Master Hold Reservation Queues' : 'Personal Line Placements'}</h1>
        <button className="btn btn-accent" onClick={() => setShowHoldModal(true)}>
          + Place Hold Request
        </button>
      </div>

      {!loading && items.length === 0 ? (
        <EmptyState icon="⏳" title="No hold requests" message="Reservations will appear here once placed." />
      ) : (
        <div className="table-wrap">
          <table className="data-table" data-testid="hold-request-table">
            <thead>
              <tr>
                <th>Queue ID</th>
                <th>Target Book Title</th>
                <th>Requesting Patron</th>
                <th>Queue Entrance Date</th>
                <th>Queue State</th>
                <th>Resolution Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((hold) => (
                <tr key={hold.id}>
                  <td>#{hold.id}</td>
                  <td>{hold.bookTitle}</td>
                  <td>{hold.accountEmail}</td>
                  <td>{hold.requestDate ? new Date(hold.requestDate).toLocaleDateString() : '-'}</td>
                  <td>
                    <span className={`badge ${badgeClass[hold.status] || 'gray'}`}>{hold.status}</span>
                  </td>
                  <td>
                    <div className="actions-cell">
                      {isStaff && hold.status !== 'FULFILLED' && (
                        <button className="btn btn-success" onClick={() => handleFulfill(hold)}>
                          Fulfill Hold
                        </button>
                      )}
                      <button className="btn-danger-text" onClick={() => handleCancel(hold)}>
                        Cancel
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={currentPage === 0} onClick={() => dispatch(setHoldPage(currentPage - 1))}>
            Prev
          </button>
          <span>
            Page {currentPage + 1} of {totalPages}
          </span>
          <button disabled={currentPage + 1 >= totalPages} onClick={() => dispatch(setHoldPage(currentPage + 1))}>
            Next
          </button>
        </div>
      )}

      {showHoldModal && (
        <BookHoldRequestForm defaultAccountId={accountId} onClose={() => setShowHoldModal(false)} />
      )}
    </div>
  );
}
