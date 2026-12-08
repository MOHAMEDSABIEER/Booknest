import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { placeHold } from '../../store/slices/bookHoldRequestSlice';
import { fetchBooks } from '../../store/slices/libraryBookSlice';

// Purpose: Modal for placing book holds.
// Labels: "Target Catalogue Volume", "Patron Account ID".
// Button: "Confirm Hold Reservation".
export default function BookHoldRequestForm({ preselectedBook, defaultAccountId, onClose }) {
  const dispatch = useDispatch();
  const { items: books } = useSelector((s) => s.libraryBook);
  const [bookId, setBookId] = useState(preselectedBook ? preselectedBook.id : '');
  const [accountId, setAccountId] = useState(defaultAccountId || '');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!preselectedBook && books.length === 0) {
      dispatch(fetchBooks({ page: 0, size: 100 }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const options = preselectedBook ? [preselectedBook] : books;

  const resetForm = () => {
    setBookId(preselectedBook ? preselectedBook.id : '');
    setAccountId(defaultAccountId || '');
    setFieldErrors({});
  };

  const validate = () => {
    const errs = {};
    if (!bookId) errs.bookId = 'Target catalogue volume is mandatory';
    if (!accountId) errs.accountId = 'Patron account ID is mandatory';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const result = await dispatch(placeHold({ bookId: Number(bookId), accountId: Number(accountId) }));
    setSubmitting(false);
    if (placeHold.fulfilled.match(result)) {
      resetForm();
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} data-testid="hold-request-modal">
        <div className="modal-header">
          <h2>Reserve Place in Item Line Queue</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="holdBookId">
              Target Catalogue Volume <span className="req">*</span>
            </label>
            <select id="holdBookId" value={bookId} onChange={(e) => setBookId(e.target.value)} required>
              <option value="">Select a volume…</option>
              {options.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} ({b.availableCopies} available)
                </option>
              ))}
            </select>
            {fieldErrors.bookId && <div className="field-error">{fieldErrors.bookId}</div>}
          </div>

          <div className="field">
            <label htmlFor="holdAccountId">
              Patron Account ID <span className="req">*</span>
            </label>
            <input
              id="holdAccountId"
              type="number"
              placeholder="Enter numerical Account ID"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              required
            />
            {fieldErrors.accountId && <div className="field-error">{fieldErrors.accountId}</div>}
          </div>

          <div className="modal-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Reserving…' : 'Confirm Hold Reservation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
