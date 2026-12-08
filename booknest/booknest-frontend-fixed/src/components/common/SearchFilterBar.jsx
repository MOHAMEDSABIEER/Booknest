import React, { useState } from 'react';

// Purpose: Unified search and filter input.
// Controls: Text input for title/author and select dropdown for category/status.
export default function SearchFilterBar({
  searchPlaceholder = 'Search…',
  searchValue,
  onSearchChange,
  filterValue,
  onFilterChange,
  filterOptions = [],
  filterAllLabel = 'All Categories / Statuses',
  onReset,
}) {
  const [localSearch, setLocalSearch] = useState(searchValue || '');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onSearchChange(localSearch);
  };

  return (
    <form className="search-filter-bar" onSubmit={handleSearchSubmit} role="search">
      <input
        type="text"
        placeholder={searchPlaceholder}
        value={localSearch}
        onChange={(e) => {
          setLocalSearch(e.target.value);
          onSearchChange(e.target.value);
        }}
        data-testid="search-input"
      />
      {filterOptions.length > 0 && (
        <select
          value={filterValue}
          onChange={(e) => onFilterChange(e.target.value)}
          data-testid="filter-select"
        >
          <option value="">{filterAllLabel}</option>
          {filterOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}
      {onReset && (
        <button type="button" className="btn btn-accent" onClick={onReset}>
          Reset Filter
        </button>
      )}
    </form>
  );
}
