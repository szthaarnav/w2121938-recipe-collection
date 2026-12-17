import type { Cuisine, Difficulty, Recipe, RecipeInput } from '../types/recipe';

export interface FormValues {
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

export type FormField = keyof FormValues;
export type FormErrors = Partial<Record<FormField, string>>;
export type TouchedFields = Partial<Record<FormField, boolean>>;

export const INITIAL_VALUES: FormValues = {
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

export function parseLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function validateForm(values: FormValues): FormErrors {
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
    errors.ingredientsText =
      'Please enter at least 2 ingredients (one per line).';
  }

  const instructions = parseLines(values.instructionsText);
  if (instructions.length < 1) {
    errors.instructionsText = 'Please enter at least 1 instruction step.';
  }

  return errors;
}

export function toRecipeInput(
  values: FormValues,
  cuisine: Cuisine
): RecipeInput {
  const tags = values.tagsText
    .split(',')
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);

  return {
    title: values.title.trim(),
    description: values.description.trim(),
    cuisine,
    difficulty: values.difficulty,
    prepTimeMinutes: Number(values.prepTimeMinutes),
    cookTimeMinutes: Number(values.cookTimeMinutes),
    servings: Number(values.servings),
    imageUrl: values.imageUrl.trim(),
    ingredients: parseLines(values.ingredientsText),
    instructions: parseLines(values.instructionsText),
    tags,
  };
}

export function recipeToFormValues(recipe: Recipe): FormValues {
  return {
    title: recipe.title,
    description: recipe.description,
    cuisine: recipe.cuisine,
    difficulty: recipe.difficulty,
    prepTimeMinutes: String(recipe.prepTimeMinutes),
    cookTimeMinutes: String(recipe.cookTimeMinutes),
    servings: String(recipe.servings),
    imageUrl: recipe.imageUrl,
    ingredientsText: recipe.ingredients.join('\n'),
    instructionsText: recipe.instructions.join('\n'),
    tagsText: recipe.tags.join(', '),
  };
}
