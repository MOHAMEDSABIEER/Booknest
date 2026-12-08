import React from 'react';
import { useDispatch } from 'react-redux';
import { payFine, waiveFine } from '../../store/slices/finePaymentSlice';

// Purpose: Modal for settling or waiving financial penalties.
// Labels: "Overdue Volume", "Assessed Amount", "Responsible Patron".
// Buttons: "Confirm Fee Settlement", "Waive Entire Amount".
export default function FinePaymentForm({ fine, isStaff, onClose }) {
  const dispatch = useDispatch();

  const handlePay = async () => {
    const result = await dispatch(payFine(fine.id));
    if (payFine.fulfilled.match(result)) onClose();
  };

  const handleWaive = async () => {
    const result = await dispatch(waiveFine(fine.id));
    if (waiveFine.fulfilled.match(result)) onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} data-testid="fine-payment-modal">
        <div className="modal-header">
          <h2>Settle Financial Penalty</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="field">
          <label>Overdue Volume</label>
          <input type="text" value={fine.bookTitle || ''} disabled />
        </div>
        <div className="field">
          <label>Assessed Amount</label>
          <input type="text" value={`$${Number(fine.amount).toFixed(2)}`} disabled />
        </div>
        <div className="field">
          <label>Responsible Patron</label>
          <input type="text" value={fine.accountEmail || ''} disabled />
        </div>

        <div className="modal-actions" style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={handlePay}>
            Confirm Fee Settlement
          </button>
          {isStaff && (
            <button className="btn btn-danger-text" style={{ flex: 1, border: '1px solid var(--danger)' }} onClick={handleWaive}>
              Waive Entire Amount
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
