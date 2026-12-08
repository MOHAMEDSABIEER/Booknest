import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { issueVolume } from '../../store/slices/bookIssueRecordSlice';
import { fetchBooks } from '../../store/slices/libraryBookSlice';

// Purpose: Modal for processing checkouts.
// Labels: "Target Library Book Volume", "Borrowing Patron Account ID".
// Button: "Confirm Book Check-out".
export default function BookIssueRecordForm({ preselectedBook, onClose }) {
  const dispatch = useDispatch();
  const { items: books } = useSelector((s) => s.libraryBook);
  const [bookId, setBookId] = useState(preselectedBook ? preselectedBook.id : '');
  const [accountId, setAccountId] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!preselectedBook && books.length === 0) {
      dispatch(fetchBooks({ page: 0, size: 100 }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const availableBooks = preselectedBook ? [preselectedBook] : books.filter((b) => b.availableCopies > 0);

  const resetForm = () => {
    setBookId(preselectedBook ? preselectedBook.id : '');
    setAccountId('');
    setFieldErrors({});
  };

  const validate = () => {
    const errs = {};
    if (!bookId) errs.bookId = 'Target library book volume is mandatory';
    if (!accountId) errs.accountId = 'Borrowing patron account ID is mandatory';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const result = await dispatch(issueVolume({ bookId: Number(bookId), accountId: Number(accountId) }));
    setSubmitting(false);
    if (issueVolume.fulfilled.match(result)) {
      resetForm();
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} data-testid="issue-book-modal">
        <div className="modal-header">
          <h2>Issue Book at Circulation Desk</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="bookId">
              Target Library Book Volume <span className="req">*</span>
            </label>
            <select id="bookId" value={bookId} onChange={(e) => setBookId(e.target.value)} required>
              <option value="">Select a volume…</option>
              {availableBooks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} ({b.availableCopies} available) - ISBN: {b.isbn}
                </option>
              ))}
            </select>
            {fieldErrors.bookId && <div className="field-error">{fieldErrors.bookId}</div>}
          </div>

          <div className="field">
            <label htmlFor="accountId">
              Borrowing Patron Account ID <span className="req">*</span>
            </label>
            <input
              id="accountId"
              type="number"
              placeholder="Enter unique Account ID (e.g. 3)"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              required
            />
            <div className="hint">Must reference an active unsuspended patron ledger tracking profile.</div>
            {fieldErrors.accountId && <div className="field-error">{fieldErrors.accountId}</div>}
          </div>

          <div className="modal-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Processing…' : 'Confirm Book Check-out'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
