import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchCirculations,
  fetchPatronHistory,
  returnVolume,
  setFilterStatus,
  setCirculationPage,
} from '../../store/slices/bookIssueRecordSlice';
import SearchFilterBar from '../common/SearchFilterBar';
import EmptyState from '../common/EmptyState';
import BookIssueRecordForm from './BookIssueRecordForm';

const STATUS_OPTIONS = [
  { value: 'ISSUED', label: 'ISSUED (Active Set)' },
  { value: 'RETURNED', label: 'RETURNED' },
  { value: 'OVERDUE', label: 'OVERDUE' },
];

const badgeClass = { ISSUED: 'blue', RETURNED: 'green', OVERDUE: 'red' };

// Purpose: Dashboard for active and historical circulations.
// Heading: "Circulation Desk Checkouts" (Staff) or "Personal Borrowing Dashboard" (Patron).
// Action: "Process Return" (Staff only).
export default function BookIssueRecordList() {
  const dispatch = useDispatch();
  const { items, loading, currentPage, totalPages, filterStatus } = useSelector((s) => s.bookIssueRecord);
  const { role, accountId } = useSelector((s) => s.auth);
  const isStaff = role === 'LIBRARIAN_STAFF' || role === 'CHIEF_LIBRARIAN';
  const [showIssueModal, setShowIssueModal] = useState(false);

  useEffect(() => {
    if (isStaff) {
      dispatch(fetchCirculations({ page: currentPage, size: 8 }));
    } else {
      dispatch(fetchPatronHistory({ accountId, page: currentPage, size: 8 }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, isStaff, accountId]);

  const visibleItems = filterStatus ? items.filter((i) => i.status === filterStatus) : items;

  const handleReturn = (record) => {
    dispatch(returnVolume(record.id));
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{isStaff ? 'Circulation Desk Checkouts' : 'Personal Borrowing Dashboard'}</h1>
        </div>
        {isStaff && (
          <button className="btn btn-accent" onClick={() => setShowIssueModal(true)}>
            + Issue Book to Patron
          </button>
        )}
      </div>

      <SearchFilterBar
        searchPlaceholder="Filter tracking logs by lifecycle state..."
        searchValue=""
        onSearchChange={() => {}}
        filterValue={filterStatus}
        onFilterChange={(val) => dispatch(setFilterStatus(val))}
        filterOptions={STATUS_OPTIONS}
        filterAllLabel="All Lifecycle States"
        onReset={() => dispatch(setFilterStatus(''))}
      />

      {!loading && visibleItems.length === 0 ? (
        <EmptyState icon="🔄" title="No circulation records" message="Checkouts will appear here once issued." />
      ) : (
        <div className="table-wrap">
          <table className="data-table" data-testid="circulation-table">
            <thead>
              <tr>
                <th>Tracking ID</th>
                <th>Volume Title</th>
                <th>Borrower Account</th>
                <th>Checkout Timestamp</th>
                <th>Target Due Date</th>
                <th>Lifecycle Status</th>
                <th>Fine Balance</th>
                {isStaff && <th>Desk Operations</th>}
              </tr>
            </thead>
            <tbody>
              {visibleItems.map((record) => (
                <tr key={record.id}>
                  <td>#{record.id}</td>
                  <td>{record.bookTitle}</td>
                  <td>{record.accountEmail}</td>
                  <td>{record.issueDate ? new Date(record.issueDate).toLocaleDateString() : '-'}</td>
                  <td>{record.dueDate ? new Date(record.dueDate).toLocaleDateString() : '-'}</td>
                  <td>
                    <span className={`badge ${badgeClass[record.status] || 'gray'}`}>{record.status}</span>
                  </td>
                  <td>{record.fineAmount ? `$${Number(record.fineAmount).toFixed(2)}` : '—'}</td>
                  {isStaff && (
                    <td>
                      {record.status === 'ISSUED' || record.status === 'OVERDUE' ? (
                        <button className="btn btn-success" onClick={() => handleReturn(record)}>
                          Process Return
                        </button>
                      ) : (
                        '—'
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={currentPage === 0} onClick={() => dispatch(setCirculationPage(currentPage - 1))}>
            Prev
          </button>
          <span>
            Page {currentPage + 1} of {totalPages}
          </span>
          <button
            disabled={currentPage + 1 >= totalPages}
            onClick={() => dispatch(setCirculationPage(currentPage + 1))}
          >
            Next
          </button>
        </div>
      )}

      {showIssueModal && <BookIssueRecordForm onClose={() => setShowIssueModal(false)} />}
    </div>
  );
}
