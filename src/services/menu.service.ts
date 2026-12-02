
import { apiRequest } from "@/lib/api";

export interface MenuCategory {
  id: string;
  name: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  _count?: {
    items: number;
  };
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  price: string | number;
  imageUrl: string | null;
  isAvailable: boolean;
  station: "KITCHEN" | "BAR";
  category?: {
    id: string;
    name: string;
  };
}

interface CategoriesResponse {
  success: boolean;
  count: number;
  data: MenuCategory[];
}

interface MenuItemsResponse {
  success: boolean;
  count: number;
  data: MenuItem[];
}

interface CategoryResponse {
  success: boolean;
  data: MenuCategory;
}

interface MenuItemResponse {
  success: boolean;
  data: MenuItem;
}

export interface CreateCategoryInput {
  name: string;
  description?: string | null;
  sortOrder?: number;
}

export interface CreateMenuItemInput {
  categoryId: string;
  name: string;
  description?: string | null;
  price: number;
  imageUrl?: string | null;
  isAvailable?: boolean;
  station?: "KITCHEN" | "BAR";
}
export type UpdateMenuItemInput = Partial<CreateMenuItemInput>;

export async function getMenuCategories(): Promise<MenuCategory[]> {
  const response =
    await apiRequest<CategoriesResponse>("/menu/categories");

  if (!response.success) {
    throw new Error("Unable to load menu categories.");
  }

  return response.data;
}

export async function getMenuItems(): Promise<MenuItem[]> {
  const response =
    await apiRequest<MenuItemsResponse>("/menu/items");

  if (!response.success) {
    throw new Error("Unable to load menu items.");
  }

  return response.data;
}

export async function createMenuCategory(
  data: CreateCategoryInput
): Promise<MenuCategory> {
  const response = await apiRequest<CategoryResponse>(
    "/menu/categories",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );

  if (!response.success) {
    throw new Error("Unable to create menu category.");
  }

  return response.data;
}

export async function createMenuItem(
  data: CreateMenuItemInput
): Promise<MenuItem> {
  const response = await apiRequest<MenuItemResponse>(
    "/menu/items",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );

  if (!response.success) {
    throw new Error("Unable to create menu item.");
  }

  return response.data;
}


export interface MenuImageUploadResponse {
  success: boolean;
  message: string;
  data: {
    imageUrl: string;
    publicId: string;
  };
}

export async function uploadMenuImage(
  file: File
): Promise<MenuImageUploadResponse["data"]> {
  const formData = new FormData();

  formData.append("image", file);

  const response = await apiRequest<MenuImageUploadResponse>(
    "/menu/images",
    {
      method: "POST",
      body: formData,
    }
  );

  if (!response.success) {
    throw new Error(response.message || "Image upload failed.");
  }

  return response.data;
}
export async function updateMenuItem(
  itemId: string,
  input: UpdateMenuItemInput
): Promise<MenuItem> {
 const response = await apiRequest<{
  success: boolean;
  message: string;
  data: MenuItem;
}>(
    `/menu/items/${itemId}`, 
    {
      method: "PATCH",
      body: JSON.stringify(input),
    }
  );

  if (!response.success) {
    throw new Error(response.message || "Failed to update menu item.");
  }

  return response.data;
}