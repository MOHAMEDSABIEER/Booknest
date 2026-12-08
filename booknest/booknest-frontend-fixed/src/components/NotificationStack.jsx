import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearError as clearAuthError } from '../store/slices/authSlice';
import { clearBookError, clearBookMessage } from '../store/slices/libraryBookSlice';
import { clearCirculationError, clearCirculationMessage } from '../store/slices/bookIssueRecordSlice';
import { clearHoldError, clearHoldMessage } from '../store/slices/bookHoldRequestSlice';
import { clearFineError, clearFineMessage } from '../store/slices/finePaymentSlice';

// Purpose: Global notification overlay for system-wide alerts.
// Logic: Aggregates errors from all Redux slices and displays them as dismissible toasts.
export default function NotificationStack() {
  const dispatch = useDispatch();
  const auth = useSelector((s) => s.auth);
  const libraryBook = useSelector((s) => s.libraryBook);
  const bookIssueRecord = useSelector((s) => s.bookIssueRecord);
  const bookHoldRequest = useSelector((s) => s.bookHoldRequest);
  const finePayment = useSelector((s) => s.finePayment);

  const [toasts, setToasts] = useState([]);

  const sources = [
    { key: 'auth-error', type: 'error', message: auth.error, clear: () => dispatch(clearAuthError()) },
    { key: 'book-error', type: 'error', message: libraryBook.error, clear: () => dispatch(clearBookError()) },
    { key: 'book-success', type: 'success', message: libraryBook.successMessage, clear: () => dispatch(clearBookMessage()) },
    { key: 'circ-error', type: 'error', message: bookIssueRecord.error, clear: () => dispatch(clearCirculationError()) },
    { key: 'circ-success', type: 'success', message: bookIssueRecord.successMessage, clear: () => dispatch(clearCirculationMessage()) },
    { key: 'hold-error', type: 'error', message: bookHoldRequest.error, clear: () => dispatch(clearHoldError()) },
    { key: 'hold-success', type: 'success', message: bookHoldRequest.successMessage, clear: () => dispatch(clearHoldMessage()) },
    { key: 'fine-error', type: 'error', message: finePayment.error, clear: () => dispatch(clearFineError()) },
    { key: 'fine-success', type: 'success', message: finePayment.successMessage, clear: () => dispatch(clearFineMessage()) },
  ];

  useEffect(() => {
    sources.forEach((source) => {
      if (source.message) {
        setToasts((prev) => {
          if (prev.some((t) => t.key === source.key && t.message === source.message)) return prev;
          return [...prev, { key: source.key, type: source.type, message: source.message, id: `${source.key}-${Date.now()}` }];
        });
        source.clear();
        const timer = setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.message !== source.message));
        }, 5000);
        return () => clearTimeout(timer);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.error, libraryBook.error, libraryBook.successMessage, bookIssueRecord.error, bookIssueRecord.successMessage, bookHoldRequest.error, bookHoldRequest.successMessage, finePayment.error, finePayment.successMessage]);

  const dismiss = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  if (toasts.length === 0) return null;

  return (
    <div className="notification-stack" role="region" aria-label="Notifications">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`} role="alert">
          <span>{t.message}</span>
          <button onClick={() => dismiss(t.id)} aria-label="Dismiss">
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
