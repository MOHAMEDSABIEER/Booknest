import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { createBook, updateBook } from '../../store/slices/libraryBookSlice';

const emptyForm = {
  isbn: '',
  title: '',
  author: '',
  category: '',
  totalCopies: 1,
  shelfLocation: '',
};

// Purpose: Modal for catalog entry creation and updates.
// Labels: "International Standard Book Number (ISBN)", "Volume Title", "Primary Author",
// "Classification Category", "Total Unit Capacity", "Stack Physical Location".
export default function LibraryBookForm({ book, onClose }) {
  const dispatch = useDispatch();
  const isEdit = Boolean(book);
  const [form, setForm] = useState(emptyForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (book) {
      setForm({
        isbn: book.isbn || '',
        title: book.title || '',
        author: book.author || '',
        category: book.category || '',
        totalCopies: book.totalCopies ?? 1,
        shelfLocation: book.shelfLocation || '',
      });
    } else {
      setForm(emptyForm);
    }
    setFieldErrors({});
  }, [book]);

  const handleChange = (field) => (e) => {
    const value = field === 'totalCopies' ? Number(e.target.value) : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    const errs = {};
    if (!form.isbn.trim()) errs.isbn = 'ISBN identifier is mandatory';
    if (!form.title.trim()) errs.title = 'Volume title is mandatory';
    if (!form.author.trim()) errs.author = 'Author is mandatory';
    if (!form.category.trim()) errs.category = 'Category is mandatory';
    if (form.totalCopies < 0) errs.totalCopies = 'Total copies cannot be negative';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const resetForm = () => {
    setForm(emptyForm);
    setFieldErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    let result;
    if (isEdit) {
      result = await dispatch(updateBook({ id: book.id, bookData: form }));
    } else {
      result = await dispatch(createBook(form));
    }
    setSubmitting(false);
    const success = isEdit ? updateBook.fulfilled.match(result) : createBook.fulfilled.match(result);
    if (success) {
      resetForm();
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} data-testid="library-book-modal">
        <div className="modal-header">
          <h2>{isEdit ? 'Modify Volume Configuration' : 'Catalogue New Library Book'}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="isbn">
              International Standard Book Number (ISBN) <span className="req">*</span>
            </label>
            <input
              id="isbn"
              type="text"
              placeholder="978-0134685991"
              value={form.isbn}
              onChange={handleChange('isbn')}
              required
              data-testid="isbn-input"
            />
            {fieldErrors.isbn && <div className="field-error">{fieldErrors.isbn}</div>}
          </div>

          <div className="field">
            <label htmlFor="title">
              Volume Title <span className="req">*</span>
            </label>
            <input
              id="title"
              type="text"
              placeholder="Enter the comprehensive book title"
              value={form.title}
              onChange={handleChange('title')}
              required
              data-testid="title-input"
            />
            {fieldErrors.title && <div className="field-error">{fieldErrors.title}</div>}
          </div>

          <div className="field">
            <label htmlFor="author">
              Primary Author <span className="req">*</span>
            </label>
            <input
              id="author"
              type="text"
              placeholder="Author Full Name"
              value={form.author}
              onChange={handleChange('author')}
              required
            />
            {fieldErrors.author && <div className="field-error">{fieldErrors.author}</div>}
          </div>

          <div className="field">
            <label htmlFor="category">
              Classification Category <span className="req">*</span>
            </label>
            <input id="category" type="text" value={form.category} onChange={handleChange('category')} required />
            {fieldErrors.category && <div className="field-error">{fieldErrors.category}</div>}
          </div>

          <div className="field">
            <label htmlFor="totalCopies">
              Total Unit Capacity <span className="req">*</span>
            </label>
            <input
              id="totalCopies"
              type="number"
              min="0"
              value={form.totalCopies}
              onChange={handleChange('totalCopies')}
              required
            />
            {fieldErrors.totalCopies && <div className="field-error">{fieldErrors.totalCopies}</div>}
          </div>

          <div className="field">
            <label htmlFor="shelfLocation">Stack Physical Location</label>
            <input id="shelfLocation" type="text" value={form.shelfLocation} onChange={handleChange('shelfLocation')} />
          </div>

          <div className="modal-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting} data-testid="save-book-button">
              {submitting ? 'Saving…' : isEdit ? 'Update Volume Entry' : 'Register Volume Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
