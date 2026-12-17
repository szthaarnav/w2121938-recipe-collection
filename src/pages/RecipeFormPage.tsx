import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { Input } from '../components/common/Input';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Textarea } from '../components/common/Textarea';
import { recipeService } from '../services/recipeService';
import { useRecipeStore } from '../store/recipeStore';
import {
  CUISINE_OPTIONS,
  DIFFICULTY_OPTIONS,
  type Cuisine,
  type Difficulty,
} from '../types/recipe';
import {
  INITIAL_VALUES,
  recipeToFormValues,
  toRecipeInput,
  validateForm,
  type FormField,
  type FormValues,
  type TouchedFields,
} from '../utils/recipeForm';

interface RecipeFormContentProps {
  initialValues: FormValues;
  isEditMode: boolean;
  recipeId?: string;
}

function RecipeFormContent({
  initialValues,
  isEditMode,
  recipeId,
}: RecipeFormContentProps) {
  const navigate = useNavigate();
  const addRecipe = useRecipeStore((state) => state.addRecipe);
  const updateRecipe = useRecipeStore((state) => state.updateRecipe);

  const [values, setValues] = useState<FormValues>(initialValues);
  const [touched, setTouched] = useState<TouchedFields>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const errors = useMemo(() => validateForm(values), [values]);
  const isFormValid = Object.keys(errors).length === 0;

  const updateField = <K extends FormField>(field: K, value: FormValues[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const markTouched = (field: FormField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const getFieldError = (field: FormField): string | undefined =>
    touched[field] ? errors[field] : undefined;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setTouched({
      title: true,
      description: true,
      cuisine: true,
      difficulty: true,
      prepTimeMinutes: true,
      cookTimeMinutes: true,
      servings: true,
      ingredientsText: true,
      instructionsText: true,
    });

    if (!isFormValid || !values.cuisine) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const payload = toRecipeInput(values, values.cuisine);

    try {
      if (isEditMode && recipeId) {
        updateRecipe(recipeId, payload);
        navigate(`/recipes/${recipeId}`);
      } else {
        const created = await recipeService.create(payload);
        addRecipe(created);
        navigate(`/recipes/${created.id}`);
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to save recipe. Please try again.';
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const cuisineError = getFieldError('cuisine');
  const cancelPath = isEditMode && recipeId ? `/recipes/${recipeId}` : '/';

  return (
    <>
      {submitError && (
        <div className="form-submit-error">
          <ErrorBanner message={submitError} />
        </div>
      )}

      <form className="form-card" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <Input
            id="recipe-title"
            label="Recipe Title"
            type="text"
            required
            placeholder="e.g., Roasted Garlic Mushroom Pasta"
            value={values.title}
            onChange={(event) => updateField('title', event.target.value)}
            onBlur={() => markTouched('title')}
            error={getFieldError('title')}
            helperText="3 to 60 characters."
          />

          <div className="form-row-two">
            <div className="form-field">
              <label htmlFor="recipe-cuisine" className="field-label">
                Cuisine
                <span className="field-required" aria-hidden="true">
                  {' '}
                  *
                </span>
              </label>
              <select
                id="recipe-cuisine"
                required
                aria-invalid={Boolean(cuisineError)}
                aria-describedby={
                  cuisineError ? 'recipe-cuisine-error' : undefined
                }
                className={`field-select ${cuisineError ? 'field-input-error' : ''}`.trim()}
                value={values.cuisine}
                onChange={(event) =>
                  updateField('cuisine', event.target.value as Cuisine | '')
                }
                onBlur={() => markTouched('cuisine')}
              >
                <option value="">Select a cuisine</option>
                {CUISINE_OPTIONS.map((cuisine) => (
                  <option key={cuisine} value={cuisine}>
                    {cuisine}
                  </option>
                ))}
              </select>
              {cuisineError && (
                <p id="recipe-cuisine-error" className="field-error" role="alert">
                  {cuisineError}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="recipe-difficulty" className="field-label">
                Difficulty
                <span className="field-required" aria-hidden="true">
                  {' '}
                  *
                </span>
              </label>
              <select
                id="recipe-difficulty"
                required
                className="field-select"
                value={values.difficulty}
                onChange={(event) =>
                  updateField('difficulty', event.target.value as Difficulty)
                }
              >
                {DIFFICULTY_OPTIONS.map((difficulty) => (
                  <option key={difficulty} value={difficulty}>
                    {difficulty}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row-three">
            <Input
              id="recipe-prep-time"
              label="Prep Time (min)"
              type="number"
              min={0}
              step={1}
              required
              value={values.prepTimeMinutes}
              onChange={(event) =>
                updateField('prepTimeMinutes', event.target.value)
              }
              onBlur={() => markTouched('prepTimeMinutes')}
              error={getFieldError('prepTimeMinutes')}
            />

            <Input
              id="recipe-cook-time"
              label="Cook Time (min)"
              type="number"
              min={1}
              step={1}
              required
              placeholder="e.g., 25"
              value={values.cookTimeMinutes}
              onChange={(event) =>
                updateField('cookTimeMinutes', event.target.value)
              }
              onBlur={() => markTouched('cookTimeMinutes')}
              error={getFieldError('cookTimeMinutes')}
            />

            <Input
              id="recipe-servings"
              label="Servings"
              type="number"
              min={1}
              max={50}
              step={1}
              required
              placeholder="e.g., 4"
              value={values.servings}
              onChange={(event) => updateField('servings', event.target.value)}
              onBlur={() => markTouched('servings')}
              error={getFieldError('servings')}
            />
          </div>

          <Textarea
            id="recipe-description"
            label="Description"
            required
            rows={3}
            placeholder="Describe the dish, flavor profile, and serving notes..."
            value={values.description}
            onChange={(event) =>
              updateField('description', event.target.value)
            }
            onBlur={() => markTouched('description')}
            error={getFieldError('description')}
            helperText="Minimum 10 characters."
          />

          <Textarea
            id="recipe-ingredients"
            label="Ingredients (one per line)"
            required
            rows={5}
            placeholder={'400 g spaghetti\n3 cloves garlic, minced\n2 tbsp olive oil'}
            value={values.ingredientsText}
            onChange={(event) =>
              updateField('ingredientsText', event.target.value)
            }
            onBlur={() => markTouched('ingredientsText')}
            error={getFieldError('ingredientsText')}
            helperText="Enter at least 2 ingredients, one on each line."
          />

          <Textarea
            id="recipe-instructions"
            label="Instructions (one step per line)"
            required
            rows={5}
            placeholder={'Boil salted water in a large pot.\nSaute garlic in olive oil until fragrant.'}
            value={values.instructionsText}
            onChange={(event) =>
              updateField('instructionsText', event.target.value)
            }
            onBlur={() => markTouched('instructionsText')}
            error={getFieldError('instructionsText')}
            helperText="Enter each step on a new line."
          />

          <div className="form-row-two">
            <Input
              id="recipe-image-url"
              label="Image URL (optional)"
              type="url"
              placeholder="https://images.unsplash.com/..."
              value={values.imageUrl}
              onChange={(event) => updateField('imageUrl', event.target.value)}
              helperText="Leave blank to use the default placeholder image."
            />

            <Input
              id="recipe-tags"
              label="Tags (comma-separated, optional)"
              type="text"
              placeholder="pasta, quick, vegetarian"
              value={values.tagsText}
              onChange={(event) => updateField('tagsText', event.target.value)}
            />
          </div>
        </div>

        <div className="form-actions">
          <Link to={cancelPath} className="btn btn-secondary btn-md">
            Cancel
          </Link>
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={!isFormValid || isSubmitting}
          >
            {isSubmitting
              ? 'Saving...'
              : isEditMode
                ? 'Update Recipe'
                : 'Create Recipe'}
          </Button>
        </div>
      </form>
    </>
  );
}

export function RecipeFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const recipes = useRecipeStore((state) => state.recipes);
  const hasLoaded = useRecipeStore((state) => state.hasLoaded);
  const isLoading = useRecipeStore((state) => state.isLoading);
  const error = useRecipeStore((state) => state.error);
  const fetchRecipes = useRecipeStore((state) => state.fetchRecipes);

  useEffect(() => {
    if (isEditMode && !hasLoaded) {
      void fetchRecipes();
    }
  }, [isEditMode, hasLoaded, fetchRecipes]);

  const existingRecipe = id
    ? recipes.find((recipe) => recipe.id === id) ?? null
    : null;

  if (isEditMode && !existingRecipe && (isLoading || !hasLoaded)) {
    return (
      <section className="page-container form-page">
        <nav aria-label="Breadcrumb" className="breadcrumb">
          <Link to="/">&larr; Back to Catalog</Link>
        </nav>
        <LoadingSpinner label="Loading recipe for editing..." />
      </section>
    );
  }

  if (isEditMode && error && !existingRecipe) {
    return (
      <section className="page-container form-page">
        <nav aria-label="Breadcrumb" className="breadcrumb">
          <Link to="/">&larr; Back to Catalog</Link>
        </nav>
        <ErrorBanner message={error} onRetry={() => void fetchRecipes(true)} />
      </section>
    );
  }

  if (isEditMode && !existingRecipe) {
    return (
      <section className="page-container form-page">
        <nav aria-label="Breadcrumb" className="breadcrumb">
          <Link to="/">&larr; Back to Catalog</Link>
        </nav>
        <EmptyState
          title="Recipe Not Found"
          description={`Cannot edit recipe "${id ?? 'unknown'}" because it was not found.`}
          actionLabel="Back to Catalog"
          onAction={() => navigate('/')}
        />
      </section>
    );
  }

  const initialValues = existingRecipe
    ? recipeToFormValues(existingRecipe)
    : INITIAL_VALUES;

  return (
    <section className="page-container form-page">
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link to="/">&larr; Back to Catalog</Link>
      </nav>

      <header className="form-header">
        <h1>{isEditMode ? 'Edit Recipe' : 'Add New Recipe'}</h1>
        <p>
          {isEditMode && existingRecipe
            ? `Editing "${existingRecipe.title}". Update the fields below and save.`
            : 'Fill in the recipe specifications below. Fields marked with * are required.'}
        </p>
      </header>

      <RecipeFormContent
        key={existingRecipe ? existingRecipe.id : 'create'}
        initialValues={initialValues}
        isEditMode={isEditMode}
        recipeId={id}
      />
    </section>
  );
}
