import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { Input } from '../components/common/Input';
import { Textarea } from '../components/common/Textarea';
import { recipeService } from '../services/recipeService';
import { useRecipeStore } from '../store/recipeStore';
import {
  CUISINE_OPTIONS,
  DIFFICULTY_OPTIONS,
  type Cuisine,
  type Difficulty,
  type RecipeInput,
} from '../types/recipe';

interface FormValues {
  title: string;
  description: string;
  cuisine: Cuisine | '';
  difficulty: Difficulty;
  prepTimeMinutes: string;
  cookTimeMinutes: string;
  servings: string;
  imageUrl: string;
  ingredientsText: string;
  instructionsText: string;
  tagsText: string;
}

type FormField = keyof FormValues;
type FormErrors = Partial<Record<FormField, string>>;
type TouchedFields = Partial<Record<FormField, boolean>>;

const INITIAL_VALUES: FormValues = {
  title: '',
  description: '',
  cuisine: '',
  difficulty: 'Easy',
  prepTimeMinutes: '10',
  cookTimeMinutes: '',
  servings: '',
  imageUrl: '',
  ingredientsText: '',
  instructionsText: '',
  tagsText: '',
};

function parseLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  const trimmedTitle = values.title.trim();
  if (!trimmedTitle) {
    errors.title = 'Recipe title is required.';
  } else if (trimmedTitle.length < 3 || trimmedTitle.length > 60) {
    errors.title = 'Title must be between 3 and 60 characters.';
  }

  const trimmedDescription = values.description.trim();
  if (!trimmedDescription) {
    errors.description = 'Description is required.';
  } else if (trimmedDescription.length < 10) {
    errors.description = 'Description must be at least 10 characters.';
  }

  if (!values.cuisine) {
    errors.cuisine = 'Please select a cuisine.';
  }

  const prepTime = Number(values.prepTimeMinutes);
  if (
    values.prepTimeMinutes.trim() === '' ||
    !Number.isInteger(prepTime) ||
    prepTime < 0
  ) {
    errors.prepTimeMinutes = 'Prep time must be a whole number of 0 or more.';
  }

  const cookTime = Number(values.cookTimeMinutes);
  if (
    values.cookTimeMinutes.trim() === '' ||
    !Number.isInteger(cookTime) ||
    cookTime <= 0
  ) {
    errors.cookTimeMinutes = 'Cook time must be a positive whole number (> 0).';
  }

  const servings = Number(values.servings);
  if (
    values.servings.trim() === '' ||
    !Number.isInteger(servings) ||
    servings < 1 ||
    servings > 50
  ) {
    errors.servings = 'Servings must be a whole number between 1 and 50.';
  }

  const ingredients = parseLines(values.ingredientsText);
  if (ingredients.length < 2) {
    errors.ingredientsText = 'Please enter at least 2 ingredients (one per line).';
  }

  const instructions = parseLines(values.instructionsText);
  if (instructions.length < 1) {
    errors.instructionsText = 'Please enter at least 1 instruction step.';
  }

  return errors;
}

export function RecipeFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const addRecipe = useRecipeStore((state) => state.addRecipe);
  const isEditMode = Boolean(id);

  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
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

    const tags = values.tagsText
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);

    const payload: RecipeInput = {
      title: values.title.trim(),
      description: values.description.trim(),
      cuisine: values.cuisine,
      difficulty: values.difficulty,
      prepTimeMinutes: Number(values.prepTimeMinutes),
      cookTimeMinutes: Number(values.cookTimeMinutes),
      servings: Number(values.servings),
      imageUrl: values.imageUrl.trim(),
      ingredients: parseLines(values.ingredientsText),
      instructions: parseLines(values.instructionsText),
      tags,
    };

    try {
      const created = await recipeService.create(payload);
      addRecipe(created);
      navigate(`/recipes/${created.id}`);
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

  return (
    <section className="page-container form-page">
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link to="/">&larr; Back to Catalog</Link>
      </nav>

      <header className="form-header">
        <h1>{isEditMode ? 'Edit Recipe' : 'Add New Recipe'}</h1>
        <p>
          {isEditMode
            ? `Modifying recipe ID: ${id}`
            : 'Fill in the recipe specifications below. Fields marked with * are required.'}
        </p>
      </header>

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
          <Link to="/" className="btn btn-secondary btn-md">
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
    </section>
  );
}
