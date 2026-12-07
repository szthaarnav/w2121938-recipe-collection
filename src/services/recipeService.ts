import type { Recipe, RecipeInput } from '../types/recipe';

const API_ENDPOINT = `${import.meta.env.BASE_URL}data/recipes.json`;
const SIMULATED_DELAY_MS = 350;

function simulateDelay(ms: number = SIMULATED_DELAY_MS): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function generateRecipeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `rec-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `rec-${Date.now().toString(36)}`;
}

export const recipeService = {
  async getAll(): Promise<Recipe[]> {
    try {
      const response = await fetch(API_ENDPOINT);
      if (!response.ok) {
        throw new Error(`Failed to fetch recipes (HTTP ${response.status})`);
      }

      await simulateDelay();
      const data: unknown = await response.json();

      if (!Array.isArray(data)) {
        throw new Error('Invalid recipe dataset format: expected an array.');
      }

      return data as Recipe[];
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('An unexpected error occurred while loading recipes.', {
        cause: error,
      });
    }
  },

  async getById(id: string): Promise<Recipe | undefined> {
    const recipes = await this.getAll();
    return recipes.find((recipe) => recipe.id === id);
  },

  async create(input: RecipeInput): Promise<Recipe> {
    try {
      await simulateDelay();
      return {
        ...input,
        id: generateRecipeId(),
        createdAt: new Date().toISOString(),
      };
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to create recipe.', { cause: error });
    }
  },

  async update(id: string, updates: Partial<RecipeInput>): Promise<Recipe> {
    try {
      const existing = await this.getById(id);
      if (!existing) {
        throw new Error(`Recipe with id "${id}" was not found.`);
      }
      return {
        ...existing,
        ...updates,
        id: existing.id,
        createdAt: existing.createdAt,
      };
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to update recipe.', { cause: error });
    }
  },

  async delete(id: string): Promise<boolean> {
    try {
      if (!id.trim()) {
        throw new Error('Recipe id is required for deletion.');
      }
      await simulateDelay();
      return true;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to delete recipe.', { cause: error });
    }
  },
};
