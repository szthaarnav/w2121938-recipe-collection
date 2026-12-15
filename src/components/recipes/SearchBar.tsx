import { useEffect, useState } from 'react';
import { useDebounce } from '../../hooks/useDebounce';

interface SearchBarProps {
  initialValue?: string;
  onSearchChange: (query: string) => void;
}

export function SearchBar({
  initialValue = '',
  onSearchChange,
}: SearchBarProps) {
  const [inputValue, setInputValue] = useState<string>(initialValue);
  const debouncedQuery = useDebounce(inputValue, 250);

  useEffect(() => {
    onSearchChange(debouncedQuery);
  }, [debouncedQuery, onSearchChange]);

  const handleClear = () => {
    setInputValue('');
    onSearchChange('');
  };

  return (
    <div className="search-bar">
      <label htmlFor="recipe-search" className="search-label">
        Search recipes
      </label>
      <div className="search-input-wrap">
        <input
          id="recipe-search"
          type="search"
          className="search-input"
          placeholder="Search by title, ingredient, or tag..."
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
        />
        {inputValue.length > 0 && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={handleClear}
            aria-label="Clear search query"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
