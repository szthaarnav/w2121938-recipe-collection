import { create } from 'zustand';
import { recipeService } from '../services/recipeService';
import type { Cuisine, Recipe, SortOption } from '../types/recipe';

export type CuisineFilter = Cuisine | 'All';

interface RecipeStore {
  recipes: Recipe[];
  isLoading: boolean;
  error: string | null;
  hasLoaded: boolean;
  searchQuery: string;
  selectedCuisine: CuisineFilter;
  sortBy: SortOption;
  fetchRecipes: (force?: boolean) => Promise<void>;
  setRecipes: (recipes: Recipe[]) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCuisine: (cuisine: CuisineFilter) => void;
  setSortBy: (sortBy: SortOption) => void;
  resetFilters: () => void;
  addRecipe: (recipe: Recipe) => void;
  updateRecipe: (id: string, updated: Partial<Recipe>) => void;
  deleteRecipe: (id: string) => void;
}

export const useRecipeStore = create<RecipeStore>((set, get) => ({
  recipes: [],
  isLoading: false,
  error: null,
  hasLoaded: false,
  searchQuery: '',
  selectedCuisine: 'All',
  sortBy: 'name',

  fetchRecipes: async (force = false) => {
    const { hasLoaded, isLoading } = get();
    if ((hasLoaded && !force) || isLoading) {
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const data = await recipeService.getAll();
      set({ recipes: data, isLoading: false, hasLoaded: true });
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to load recipes. Please try again.';
      set({ error: message, isLoading: false });
    }
  },

  setRecipes: (recipes) => set({ recipes, hasLoaded: true }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedCuisine: (selectedCuisine) => set({ selectedCuisine }),
  setSortBy: (sortBy) => set({ sortBy }),

  resetFilters: () =>
    set({
      searchQuery: '',
      selectedCuisine: 'All',
      sortBy: 'name',
    }),

  addRecipe: (recipe) =>
    set((state) => ({
      recipes: [recipe, ...state.recipes],
    })),

  updateRecipe: (id, updated) =>
    set((state) => ({
      recipes: state.recipes.map((recipe) =>
        recipe.id === id ? { ...recipe, ...updated } : recipe
      ),
    })),

  deleteRecipe: (id) =>
    set((state) => ({
      recipes: state.recipes.filter((recipe) => recipe.id !== id),
    })),
}));
