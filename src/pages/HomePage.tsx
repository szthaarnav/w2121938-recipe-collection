import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ConfirmDeleteModal } from '../components/recipes/ConfirmDeleteModal';
import { RecipeCard } from '../components/recipes/RecipeCard';
import { RecipeFilter } from '../components/recipes/RecipeFilter';
import { SearchBar } from '../components/recipes/SearchBar';
import { recipeService } from '../services/recipeService';
import { useRecipeStore } from '../store/recipeStore';
import type { Difficulty, Recipe } from '../types/recipe';

const DIFFICULTY_RANK: Record<Difficulty, number> = {
  Easy: 1,
  Medium: 2,
  Hard: 3,
};

export function HomePage() {
  const recipes = useRecipeStore((state) => state.recipes);
  const isLoading = useRecipeStore((state) => state.isLoading);
  const error = useRecipeStore((state) => state.error);
  const searchQuery = useRecipeStore((state) => state.searchQuery);
  const selectedCuisine = useRecipeStore((state) => state.selectedCuisine);
  const sortBy = useRecipeStore((state) => state.sortBy);
  const fetchRecipes = useRecipeStore((state) => state.fetchRecipes);
  const setSearchQuery = useRecipeStore((state) => state.setSearchQuery);
  const setSelectedCuisine = useRecipeStore((state) => state.setSelectedCuisine);
  const setSortBy = useRecipeStore((state) => state.setSortBy);
  const resetFilters = useRecipeStore((state) => state.resetFilters);
  const deleteRecipe = useRecipeStore((state) => state.deleteRecipe);

  const [resetKey, setResetKey] = useState(0);
  const [recipeToDelete, setRecipeToDelete] = useState<Recipe | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    void fetchRecipes();
  }, [fetchRecipes]);

  const filteredRecipes = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const matching = recipes.filter((recipe) => {
      const matchesCuisine =
        selectedCuisine === 'All' || recipe.cuisine === selectedCuisine;

      if (!matchesCuisine) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const inTitle = recipe.title.toLowerCase().includes(normalizedQuery);
      const inDescription = recipe.description
        .toLowerCase()
        .includes(normalizedQuery);
      const inCuisine = recipe.cuisine.toLowerCase().includes(normalizedQuery);
      const inTags = recipe.tags.some((tag) =>
        tag.toLowerCase().includes(normalizedQuery)
      );
      const inIngredients = recipe.ingredients.some((item) =>
        item.toLowerCase().includes(normalizedQuery)
      );

      return (
        inTitle || inDescription || inCuisine || inTags || inIngredients
      );
    });

    return [...matching].sort((a, b) => {
      if (sortBy === 'time') {
        const timeA = a.prepTimeMinutes + a.cookTimeMinutes;
        const timeB = b.prepTimeMinutes + b.cookTimeMinutes;
        return timeA - timeB;
      }

      if (sortBy === 'difficulty') {
        return DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty];
      }

      return a.title.localeCompare(b.title);
    });
  }, [recipes, searchQuery, selectedCuisine, sortBy]);

  const handleResetFilters = () => {
    resetFilters();
    setResetKey((prev) => prev + 1);
  };

  const handleRequestDelete = (recipe: Recipe) => {
    setDeleteError(null);
    setRecipeToDelete(recipe);
  };

  const handleCancelDelete = () => {
    if (!isDeleting) {
      setRecipeToDelete(null);
      setDeleteError(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!recipeToDelete) {
      return;
    }

    setIsDeleting(true);
    setDeleteError(null);

    try {
      await recipeService.delete(recipeToDelete.id);
      deleteRecipe(recipeToDelete.id);
      setRecipeToDelete(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to delete recipe. Please try again.';
      setDeleteError(message);
    } finally {
      setIsDeleting(false);
    }
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedCuisine !== 'All';

  return (
    <section className="page-container">
      <div className="hero-banner">
        <h1>Discover &amp; Share Culinary Recipes</h1>
        <p>
          Explore handcrafted recipes with rich ingredients, cook times, and
          step-by-step guidance.
        </p>
        <div className="hero-actions">
          <Link to="/recipes/add" className="btn btn-primary">
            + Create New Recipe
          </Link>
        </div>
      </div>

      <section className="catalog-section" aria-label="Recipe Catalog">
        <div className="catalog-header">
          <h2>Recipe Catalog</h2>
          {!isLoading && !error && (
            <span className="catalog-count">
              Showing {filteredRecipes.length} of {recipes.length}{' '}
              {recipes.length === 1 ? 'recipe' : 'recipes'}
            </span>
          )}
        </div>

        <div className="catalog-controls">
          <SearchBar
            key={resetKey}
            initialValue={searchQuery}
            onSearchChange={setSearchQuery}
          />
          <RecipeFilter
            selectedCuisine={selectedCuisine}
            sortBy={sortBy}
            onCuisineChange={setSelectedCuisine}
            onSortChange={setSortBy}
          />
        </div>

        {isLoading && <LoadingSpinner label="Loading recipes..." />}

        {!isLoading && error && (
          <ErrorBanner message={error} onRetry={() => void fetchRecipes(true)} />
        )}

        {!isLoading && !error && recipes.length === 0 && (
          <EmptyState
            title="No recipes found"
            description="Your recipe collection is currently empty. Add a new recipe to get started."
          />
        )}

        {!isLoading &&
          !error &&
          recipes.length > 0 &&
          filteredRecipes.length === 0 && (
            <EmptyState
              title="No matching recipes"
              description="No recipes matched your current search or cuisine filter."
              actionLabel={hasActiveFilters ? 'Reset Filters' : undefined}
              onAction={hasActiveFilters ? handleResetFilters : undefined}
            />
          )}

        {!isLoading && !error && filteredRecipes.length > 0 && (
          <div className="recipe-grid">
            {filteredRecipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                onDelete={handleRequestDelete}
              />
            ))}
          </div>
        )}
      </section>

      <ConfirmDeleteModal
        isOpen={recipeToDelete !== null}
        recipeTitle={recipeToDelete?.title ?? ''}
        isDeleting={isDeleting}
        error={deleteError}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={handleCancelDelete}
      />
    </section>
  );
}
