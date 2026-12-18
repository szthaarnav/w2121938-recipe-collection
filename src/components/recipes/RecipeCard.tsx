import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Difficulty, Recipe } from '../../types/recipe';
import { Badge, type BadgeVariant } from '../common/Badge';
import { Button } from '../common/Button';

const FALLBACK_IMAGE = `${import.meta.env.BASE_URL}placeholder-recipe.svg`;

const DIFFICULTY_BADGE_MAP: Record<Difficulty, BadgeVariant> = {
  Easy: 'success',
  Medium: 'warning',
  Hard: 'danger',
};

interface RecipeCardProps {
  recipe: Recipe;
  onDelete?: (recipe: Recipe) => void;
}

export function RecipeCard({ recipe, onDelete }: RecipeCardProps) {
  const [hasImageError, setHasImageError] = useState(false);

  const imageSrc =
    hasImageError || !recipe.imageUrl.trim() ? FALLBACK_IMAGE : recipe.imageUrl;
  const totalMinutes = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  const handleImageError = () => {
    if (!hasImageError) {
      setHasImageError(true);
    }
  };

  return (
    <article className="recipe-card">
      <div className="recipe-card-media">
        <img
          src={imageSrc}
          alt={`Prepared dish of ${recipe.title}`}
          className="recipe-card-img"
          loading="lazy"
          onError={handleImageError}
        />
      </div>

      <div className="recipe-card-body">
        <div className="recipe-card-badges">
          <Badge variant="primary">{recipe.cuisine}</Badge>
          <Badge variant={DIFFICULTY_BADGE_MAP[recipe.difficulty]}>
            {recipe.difficulty}
          </Badge>
        </div>

        <h3 className="recipe-card-title">{recipe.title}</h3>
        <p className="recipe-card-description">{recipe.description}</p>

        <div className="recipe-card-footer">
          <div className="recipe-card-meta">
            <span>{totalMinutes} min</span>
            <span aria-hidden="true">|</span>
            <span>
              {recipe.servings} {recipe.servings === 1 ? 'serving' : 'servings'}
            </span>
          </div>
          <div className="recipe-card-actions">
            <Link
              to={`/recipes/${recipe.id}`}
              className="btn btn-primary btn-sm"
            >
              View Recipe
            </Link>
            {onDelete && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => onDelete(recipe)}
                aria-label={`Delete ${recipe.title}`}
              >
                Delete
              </Button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
