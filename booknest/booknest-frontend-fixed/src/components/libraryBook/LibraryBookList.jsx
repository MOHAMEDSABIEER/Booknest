import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchBooks,
  deleteBook,
  setSearchQuery,
  setCategoryFilter,
  setCurrentPage,
} from '../../store/slices/libraryBookSlice';
import CapacityBar from '../common/CapacityBar';
import SearchFilterBar from '../common/SearchFilterBar';
import EmptyState from '../common/EmptyState';
import LibraryBookForm from './LibraryBookForm';
import BookIssueRecordForm from '../bookIssueRecord/BookIssueRecordForm';
import BookHoldRequestForm from '../bookHoldRequest/BookHoldRequestForm';

// Purpose: Primary catalog management grid.
// Heading: "Library Master Catalogue".
export default function LibraryBookList() {
  const dispatch = useDispatch();
  const { items, loading, currentPage, totalPages, searchQuery, categoryFilter } = useSelector(
    (s) => s.libraryBook
  );
  const { role, accountId } = useSelector((s) => s.auth);
  const isStaff = role === 'LIBRARIAN_STAFF' || role === 'CHIEF_LIBRARIAN';

  const [showBookModal, setShowBookModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [issuingBook, setIssuingBook] = useState(null);
  const [holdingBook, setHoldingBook] = useState(null);

  useEffect(() => {
    dispatch(fetchBooks({ page: currentPage, size: 8 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, searchQuery, categoryFilter]);

  const handleAddNew = () => {
    setEditingBook(null);
    setShowBookModal(true);
  };

  const handleEdit = (book) => {
    setEditingBook(book);
    setShowBookModal(true);
  };

  const handleDelete = (book) => {
    const confirmed = window.confirm(`Delete "${book.title}" from the catalogue? This cannot be undone.`);
    if (confirmed) {
      dispatch(deleteBook(book.id));
    }
  };

  const categoryOptions = Array.from(new Set(items.map((b) => b.category).filter(Boolean))).map((c) => ({
    value: c,
    label: c,
  }));

  return (
    <div className="page">
      <div className="page-header">
        <h1>Library Master Catalogue</h1>
        {isStaff && (
          <button className="btn btn-accent" onClick={handleAddNew} data-testid="add-new-book-button">
            + Add New Book
          </button>
        )}
      </div>

      <SearchFilterBar
        searchPlaceholder="Search by book title or author name..."
        searchValue={searchQuery}
        onSearchChange={(val) => dispatch(setSearchQuery(val))}
        filterValue={categoryFilter}
        onFilterChange={(val) => dispatch(setCategoryFilter(val))}
        filterOptions={categoryOptions}
        filterAllLabel="All Categories / Statuses"
      />

      {!loading && items.length === 0 ? (
        <EmptyState icon="📚" title="No volumes found" message="Try adjusting your search or filters." />
      ) : (
        <div className="table-wrap">
          <table className="data-table" data-testid="library-book-table">
            <thead>
              <tr>
                <th>ISBN Number</th>
                <th>Title</th>
                <th>Author</th>
                <th>Category</th>
                <th>Shelf Availability</th>
                <th>Service Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((book) => (
                <tr key={book.id} data-testid="book-row">
                  <td>{book.isbn}</td>
                  <td>{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.category}</td>
                  <td>
                    <CapacityBar available={book.availableCopies} total={book.totalCopies} />
                  </td>
                  <td>
                    <div className="actions-cell">
                      {isStaff && (
                        <>
                          <button className="btn-link" onClick={() => handleEdit(book)} data-testid="edit-book-button">
                            Edit
                          </button>
                          <button
                            className="btn-danger-text"
                            onClick={() => handleDelete(book)}
                            data-testid="delete-book-button"
                          >
                            Delete
                          </button>
                        </>
                      )}
                      {isStaff && book.availableCopies > 0 && (
                        <button
                          className="btn btn-warning"
                          onClick={() => setIssuingBook(book)}
                          data-testid="issue-button"
                        >
                          Issue
                        </button>
                      )}
                      {book.availableCopies === 0 && (
                        <button
                          className="btn btn-accent"
                          onClick={() => setHoldingBook(book)}
                          data-testid="hold-button"
                        >
                          Place Hold
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination" data-testid="pagination">
          <button
            disabled={currentPage === 0}
            onClick={() => dispatch(setCurrentPage(currentPage - 1))}
          >
            Previous
          </button>
          <span>
            Page {currentPage + 1} of {totalPages}
          </span>
          <button
            disabled={currentPage + 1 >= totalPages}
            onClick={() => dispatch(setCurrentPage(currentPage + 1))}
          >
            Next
          </button>
        </div>
      )}

      {showBookModal && <LibraryBookForm book={editingBook} onClose={() => setShowBookModal(false)} />}
      {issuingBook && (
        <BookIssueRecordForm preselectedBook={issuingBook} onClose={() => setIssuingBook(null)} />
      )}
      {holdingBook && (
        <BookHoldRequestForm
          preselectedBook={holdingBook}
          defaultAccountId={accountId}
          onClose={() => setHoldingBook(null)}
        />
      )}
    </div>
  );
}
