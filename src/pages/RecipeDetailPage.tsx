import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge, type BadgeVariant } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ConfirmDeleteModal } from '../components/recipes/ConfirmDeleteModal';
import { recipeService } from '../services/recipeService';
import { useRecipeStore } from '../store/recipeStore';
import type { Difficulty, Recipe } from '../types/recipe';

const FALLBACK_IMAGE = `${import.meta.env.BASE_URL}placeholder-recipe.svg`;

const DIFFICULTY_BADGE_MAP: Record<Difficulty, BadgeVariant> = {
  Easy: 'success',
  Medium: 'warning',
  Hard: 'danger',
};

export function RecipeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const storeRecipes = useRecipeStore((state) => state.recipes);
  const deleteRecipe = useRecipeStore((state) => state.deleteRecipe);
  const cachedRecipe = id
    ? storeRecipes.find((item) => item.id === id) ?? null
    : null;

  const [recipe, setRecipe] = useState<Recipe | null>(cachedRecipe);
  const [isLoading, setIsLoading] = useState<boolean>(!cachedRecipe);
  const [error, setError] = useState<string | null>(null);
  const [hasImageError, setHasImageError] = useState<boolean>(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const fetchRecipe = useCallback(async (recipeId: string) => {
    setIsLoading(true);
    setError(null);
    setHasImageError(false);

    try {
      const found = await recipeService.getById(recipeId);
      setRecipe(found ?? null);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to load recipe details. Please try again.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    if (cachedRecipe) {
      return () => {
        isMounted = false;
      };
    }

    if (!id) {
      Promise.resolve().then(() => {
        if (isMounted) {
          setRecipe(null);
          setIsLoading(false);
        }
      });
      return () => {
        isMounted = false;
      };
    }

    recipeService
      .getById(id)
      .then((found) => {
        if (isMounted) {
          setRecipe(found ?? null);
          setHasImageError(false);
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          const message =
            err instanceof Error
              ? err.message
              : 'Failed to load recipe details. Please try again.';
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
  }, [id, cachedRecipe]);

  const handleRetry = () => {
    if (id) {
      void fetchRecipe(id);
    }
  };

  const handleImageError = () => {
    if (!hasImageError) {
      setHasImageError(true);
    }
  };

  const handleOpenDeleteModal = () => {
    setDeleteError(null);
    setIsDeleteModalOpen(true);
  };

  const handleCancelDelete = () => {
    if (!isDeleting) {
      setIsDeleteModalOpen(false);
      setDeleteError(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!recipe) {
      return;
    }

    setIsDeleting(true);
    setDeleteError(null);

    try {
      await recipeService.delete(recipe.id);
      deleteRecipe(recipe.id);
      setIsDeleteModalOpen(false);
      navigate('/', { replace: true });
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

  if (isLoading) {
    return (
      <section className="page-container">
        <nav aria-label="Breadcrumb" className="breadcrumb">
          <Link to="/">&larr; Back to Catalog</Link>
        </nav>
        <LoadingSpinner label="Loading recipe details..." />
      </section>
    );
  }

  if (error) {
    return (
      <section className="page-container">
        <nav aria-label="Breadcrumb" className="breadcrumb">
          <Link to="/">&larr; Back to Catalog</Link>
        </nav>
        <ErrorBanner message={error} onRetry={handleRetry} />
      </section>
    );
  }

  if (!recipe) {
    return (
      <section className="page-container">
        <nav aria-label="Breadcrumb" className="breadcrumb">
          <Link to="/">&larr; Back to Catalog</Link>
        </nav>
        <EmptyState
          title="Recipe Not Found"
          description={`No recipe was found for ID "${id ?? 'unknown'}". It may have been removed or the link is invalid.`}
          actionLabel="Back to Catalog"
          onAction={() => navigate('/')}
        />
      </section>
    );
  }

  const imageSrc =
    hasImageError || !recipe.imageUrl.trim() ? FALLBACK_IMAGE : recipe.imageUrl;
  const totalMinutes = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  return (
    <section className="page-container">
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link to="/">&larr; Back to Catalog</Link>
      </nav>

      <article className="recipe-detail">
        <div className="recipe-detail-hero">
          <div className="recipe-detail-media">
            <img
              src={imageSrc}
              alt={`Prepared dish of ${recipe.title}`}
              className="recipe-detail-img"
              onError={handleImageError}
            />
          </div>

          <div className="recipe-detail-summary">
            <div className="recipe-card-badges">
              <Badge variant="primary">{recipe.cuisine}</Badge>
              <Badge variant={DIFFICULTY_BADGE_MAP[recipe.difficulty]}>
                {recipe.difficulty}
              </Badge>
            </div>

            <h1 className="recipe-detail-title">{recipe.title}</h1>
            <p className="recipe-detail-description">{recipe.description}</p>

            <dl className="recipe-detail-stats">
              <div className="recipe-stat">
                <dt>Prep Time</dt>
                <dd>{recipe.prepTimeMinutes} min</dd>
              </div>
              <div className="recipe-stat">
                <dt>Cook Time</dt>
                <dd>{recipe.cookTimeMinutes} min</dd>
              </div>
              <div className="recipe-stat">
                <dt>Total Time</dt>
                <dd>{totalMinutes} min</dd>
              </div>
              <div className="recipe-stat">
                <dt>Servings</dt>
                <dd>{recipe.servings}</dd>
              </div>
            </dl>

            {recipe.tags.length > 0 && (
              <div className="recipe-detail-tags" aria-label="Recipe tags">
                {recipe.tags.map((tag) => (
                  <Badge key={tag} variant="neutral">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            <div className="recipe-detail-actions">
              <Link
                to={`/recipes/edit/${recipe.id}`}
                className="btn btn-outline btn-sm"
              >
                Edit Recipe
              </Link>
              <Button
                variant="danger"
                size="sm"
                onClick={handleOpenDeleteModal}
              >
                Delete Recipe
              </Button>
            </div>
          </div>
        </div>

        <div className="recipe-detail-columns">
          <section
            className="recipe-detail-panel"
            aria-labelledby="ingredients-heading"
          >
            <h2 id="ingredients-heading">Ingredients</h2>
            <ul className="recipe-ingredients-list">
              {recipe.ingredients.map((ingredient, index) => (
                <li key={`${index}-${ingredient}`}>{ingredient}</li>
              ))}
            </ul>
          </section>

          <section
            className="recipe-detail-panel"
            aria-labelledby="instructions-heading"
          >
            <h2 id="instructions-heading">Instructions</h2>
            <ol className="recipe-instructions-list">
              {recipe.instructions.map((step, index) => (
                <li key={`${index}-${step.slice(0, 20)}`}>{step}</li>
              ))}
            </ol>
          </section>
        </div>
      </article>

      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        recipeTitle={recipe.title}
        isDeleting={isDeleting}
        error={deleteError}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={handleCancelDelete}
      />
    </section>
  );
}
