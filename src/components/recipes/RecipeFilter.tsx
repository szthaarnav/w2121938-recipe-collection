import type { CuisineFilter } from '../../store/recipeStore';
import { CUISINE_OPTIONS, type SortOption } from '../../types/recipe';

interface RecipeFilterProps {
  selectedCuisine: CuisineFilter;
  sortBy: SortOption;
  onCuisineChange: (cuisine: CuisineFilter) => void;
  onSortChange: (sortBy: SortOption) => void;
}

const CUISINE_TABS: readonly CuisineFilter[] = ['All', ...CUISINE_OPTIONS];

export function RecipeFilter({
  selectedCuisine,
  sortBy,
  onCuisineChange,
  onSortChange,
}: RecipeFilterProps) {
  return (
    <div className="recipe-filter-bar">
      <div
        className="cuisine-pills"
        role="group"
        aria-label="Filter recipes by cuisine"
      >
        {CUISINE_TABS.map((cuisine) => {
          const isSelected = selectedCuisine === cuisine;
          return (
            <button
              key={cuisine}
              type="button"
              className={`filter-pill ${isSelected ? 'active' : ''}`}
              aria-pressed={isSelected}
              onClick={() => onCuisineChange(cuisine)}
            >
              {cuisine}
            </button>
          );
        })}
      </div>

      <div className="sort-control">
        <label htmlFor="recipe-sort" className="sort-label">
          Sort by
        </label>
        <select
          id="recipe-sort"
          className="sort-select"
          value={sortBy}
          onChange={(event) => onSortChange(event.target.value as SortOption)}
        >
          <option value="name">Name (A-Z)</option>
          <option value="time">Total Time (Shortest)</option>
          <option value="difficulty">Difficulty (Easy-Hard)</option>
        </select>
      </div>
    </div>
  );
}
