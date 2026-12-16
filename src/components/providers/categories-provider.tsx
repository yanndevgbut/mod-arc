"use client";

import { createContext, useContext } from "react";
import type { Category } from "@/lib/types";
import { DEFAULT_CATEGORIES, findCategory } from "@/data/categories";

const CategoriesContext = createContext<Category[]>(DEFAULT_CATEGORIES);

/** Shares the database-backed shelf list with client components. */
export function CategoriesProvider({
  categories,
  children,
}: {
  categories: Category[];
  children: React.ReactNode;
}) {
  return (
    <CategoriesContext.Provider value={categories}>{children}</CategoriesContext.Provider>
  );
}

export function useCategories() {
  return useContext(CategoriesContext);
}

export function useCategory(id: string | undefined) {
  return findCategory(useContext(CategoriesContext), id);
}
