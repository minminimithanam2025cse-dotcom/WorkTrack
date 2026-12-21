import React from 'react';
import { Search, X } from 'lucide-react';

function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
  ariaLabel = 'Search'
}) {
  return (
    <div className={`wt-searchbar ${className}`}>
      <span className="wt-searchbar-icon">
        <Search size={17} />
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
      />
      {value && (
        <button
          type="button"
          className="wt-searchbar-clear"
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}

export default SearchBar;
