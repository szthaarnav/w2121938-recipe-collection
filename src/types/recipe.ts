export const CUISINE_OPTIONS = [
  'Italian',
  'Asian',
  'Mexican',
  'Mediterranean',
  'American',
  'Indian',
  'French',
] as const;

export type Cuisine = (typeof CUISINE_OPTIONS)[number];

export const DIFFICULTY_OPTIONS = ['Easy', 'Medium', 'Hard'] as const;

export type Difficulty = (typeof DIFFICULTY_OPTIONS)[number];

export type SortOption = 'name' | 'time' | 'difficulty';

export interface Recipe {
  id: string;
  title: string;
  description: string;
  cuisine: Cuisine;
  difficulty: Difficulty;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  imageUrl: string;
  ingredients: string[];
  instructions: string[];
  tags: string[];
  createdAt: string;
}

export type RecipeInput = Omit<Recipe, 'id' | 'createdAt'>;
