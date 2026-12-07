import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { recipeService } from '../services/recipeService';
import type { Recipe } from '../types/recipe';

export function HomePage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadRecipes = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await recipeService.getAll();
      setRecipes(data);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to load recipes. Please try again.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    recipeService
      .getAll()
      .then((data) => {
        if (isMounted) {
          setRecipes(data);
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          const message =
            err instanceof Error
              ? err.message
              : 'Failed to load recipes. Please try again.';
          setError(message);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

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
              {recipes.length} {recipes.length === 1 ? 'recipe' : 'recipes'} available
            </span>
          )}
        </div>

        {isLoading && <LoadingSpinner label="Loading recipes..." />}

        {!isLoading && error && (
          <ErrorBanner message={error} onRetry={loadRecipes} />
        )}

        {!isLoading && !error && recipes.length === 0 && (
          <EmptyState
            title="No recipes found"
            description="Your recipe collection is currently empty. Add a new recipe to get started."
          />
        )}

        {!isLoading && !error && recipes.length > 0 && (
          <div className="initial-recipe-list">
            {recipes.map((recipe) => (
              <article key={recipe.id} className="initial-recipe-item">
                <h3>{recipe.title}</h3>
                <p>{recipe.description}</p>
                <div className="initial-recipe-meta">
                  <span>{recipe.cuisine}</span>
                  <span>{recipe.difficulty}</span>
                  <span>{recipe.prepTimeMinutes + recipe.cookTimeMinutes} min</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
