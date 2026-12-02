
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  getMenuCategories,
  getMenuItems,
  createMenuCategory,
  createMenuItem,
  uploadMenuImage,
  updateMenuItem,
} from "@/services/menu.service";
import type {
  MenuCategory,
  MenuItem,
} from "@/services/menu.service";
import "./menu.css";

export const instant = false;

type ItemForm = {
  name: string;
  description: string;
  price: string;
  categoryId: string;
  station: "KITCHEN" | "BAR";
  isAvailable: boolean;
};

const emptyForm: ItemForm = {
  name: "",
  description: "",
  price: "",
  categoryId: "",
  station: "KITCHEN",
  isAvailable: true,
};

export default function MenuPage() {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [itemModal, setItemModal] = useState(false);
  const [categoryModal, setCategoryModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [form, setForm] = useState<ItemForm>(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  async function loadMenu() {
    setLoading(true);
    setError("");

    try {
      const [categoryData, itemData] = await Promise.all([
        getMenuCategories(),
        getMenuItems(),
      ]);

      setCategories(categoryData);
      setItems(itemData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load menu."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMenu();
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" ||
        item.categoryId === selectedCategory ||
        item.category?.id === selectedCategory;

      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [items, selectedCategory, search]);

  function openNewItem() {
    setEditingItem(null);
    setForm({
      ...emptyForm,
      categoryId: categories[0]?.id ?? "",
    });
    setImageFile(null);
    setImagePreview("");
    setItemModal(true);
  }

  function openEditItem(item: MenuItem) {
    setEditingItem(item);
    setForm({
      name: item.name,
      description: item.description ?? "",
      price: String(item.price),
      categoryId: item.categoryId,
      station: item.station,
      isAvailable: item.isAvailable,
    });
    setImageFile(null);
    setImagePreview(item.imageUrl ?? "");
    setItemModal(true);
  }

  function selectImage(file?: File) {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPEG, PNG, or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be 5 MB or smaller.");
      return;
    }

    setError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function saveItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      let imageUrl = editingItem?.imageUrl ?? null;

      if (imageFile) {
        const uploaded = await uploadMenuImage(imageFile);
        imageUrl = uploaded.imageUrl;
      }

      const payload = {
        ...form,
        price: Number(form.price),
        imageUrl,
      };

      if (editingItem) {
  await updateMenuItem(editingItem.id, payload);
} else {
  await createMenuItem(payload);
}

      
      setItemModal(false);
      await loadMenu();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save item."
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();

    if (!name) return;

    setSaving(true);
    setError("");

    try {
      await createMenuCategory({
        name,
        description: String(formData.get("description") ?? ""),
        sortOrder: categories.length,
      });

      setCategoryModal(false);
      await loadMenu();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create category."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="menu-studio">
      <header className="menu-header">
        <div>
          <p className="menu-eyebrow">RESTAURANT MANAGEMENT</p>
          <h1>Menu Studio</h1>
          <p className="menu-subtitle">
            Manage your menu, photos, prices, and availability.
          </p>
        </div>

        <div className="menu-header-actions">
          <button
            className="menu-button menu-button-secondary"
            onClick={() => setCategoryModal(true)}
          >
            Add category
          </button>
          <button className="menu-button" onClick={openNewItem}>
            Add menu item
          </button>
        </div>
      </header>

      {error && <div className="menu-error">{error}</div>}

      <section className="menu-toolbar">
        <div className="menu-search">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search menu items..."
            aria-label="Search menu items"
          />
        </div>

        <span className="menu-count">
          {filteredItems.length} items
        </span>
      </section>

      <div className="menu-layout">
        <aside className="menu-categories">
          <p className="menu-section-label">CATEGORIES</p>

          <button
            className={selectedCategory === "all" ? "active" : ""}
            onClick={() => setSelectedCategory("all")}
          >
            All menu items
            <span>{items.length}</span>
          </button>

          {categories.map((category) => (
            <button
              key={category.id}
              className={
                selectedCategory === category.id ? "active" : ""
              }
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.name}
              <span>
                {
                  items.filter(
                    (item) => item.categoryId === category.id
                  ).length
                }
              </span>
            </button>
          ))}
        </aside>

        <section className="menu-items-area">
          {loading ? (
            <div className="menu-empty">
              <h3>Loading menu</h3>
              <p>Fetching your restaurant menu...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="menu-empty">
              <h3>No menu items found</h3>
              <p>
                Add your first item or choose another category.
              </p>
              <button className="menu-button" onClick={openNewItem}>
                Add menu item
              </button>
            </div>
          ) : (
            <div className="menu-item-grid">
              {filteredItems.map((item) => (
                <article className="menu-item-card" key={item.id}>
                  <div className="menu-item-photo">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} />
                    ) : (
                      <div className="menu-photo-empty">
                        <span>No photo</span>
                      </div>
                    )}

                    <span
                      className={
                        item.isAvailable
                          ? "menu-status available"
                          : "menu-status unavailable"
                      }
                    >
                      {item.isAvailable ? "Available" : "Unavailable"}
                    </span>
                  </div>

                  <div className="menu-item-content">
                    <div className="menu-item-heading">
                      <h3>{item.name}</h3>
                      <strong>
                        KES {Number(item.price).toLocaleString("en-KE")}
                      </strong>
                    </div>

                    <p>{item.description || "No description added."}</p>

                    <div className="menu-item-footer">
                      <span>
                        {item.category?.name ?? "Menu item"}
                      </span>
                      <button onClick={() => openEditItem(item)}>
                        Edit
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {itemModal && (
        <div className="menu-modal-backdrop">
          <form className="menu-modal" onSubmit={saveItem}>
            <div className="menu-modal-header">
              <div>
                <p className="menu-eyebrow">MENU MANAGEMENT</p>
                <h2>{editingItem ? "Edit item" : "Add menu item"}</h2>
              </div>
              <button
                type="button"
                className="menu-close"
                onClick={() => setItemModal(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <label className="menu-image-picker">
              {imagePreview ? (
                <img src={imagePreview} alt="Menu item preview" />
              ) : (
                <div>
                  <strong>Add item photo</strong>
                  <span>JPEG, PNG or WebP · Max 5 MB</span>
                </div>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) =>
                  selectImage(event.target.files?.[0])
                }
              />
            </label>

            <label>
              Item name
              <input
                required
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
              />
            </label>

            <label>
              Description
              <textarea
                rows={3}
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
              />
            </label>

            <div className="menu-form-row">
              <label>
                Price (KES)
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.price}
                  onChange={(event) =>
                    setForm({ ...form, price: event.target.value })
                  }
                />
              </label>

              <label>
                Category
                <select
                  required
                  value={form.categoryId}
                  onChange={(event) =>
                    setForm({ ...form, categoryId: event.target.value })
                  }
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="menu-form-row">
              <label>
                Preparation station
                <select
                  value={form.station}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      station: event.target.value as ItemForm["station"],
                    })
                  }
                >
                  <option value="KITCHEN">Kitchen</option>
                  <option value="BAR">Bar</option>
                </select>
              </label>

              <label className="menu-availability">
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      isAvailable: event.target.checked,
                    })
                  }
                />
                Available for ordering
              </label>
            </div>

            <div className="menu-modal-actions">
              <button
                type="button"
                className="menu-button menu-button-secondary"
                onClick={() => setItemModal(false)}
              >
                Cancel
              </button>
              <button className="menu-button" disabled={saving}>
                {saving ? "Saving..." : "Save menu item"}
              </button>
            </div>
          </form>
        </div>
      )}

      {categoryModal && (
        <div className="menu-modal-backdrop">
          <form className="menu-modal menu-category-modal" onSubmit={saveCategory}>
            <div className="menu-modal-header">
              <h2>Add category</h2>
              <button
                type="button"
                className="menu-close"
                onClick={() => setCategoryModal(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <label>
              Category name
              <input name="name" required maxLength={80} />
            </label>

            <label>
              Description
              <textarea name="description" rows={3} />
            </label>

            <div className="menu-modal-actions">
              <button
                type="button"
                className="menu-button menu-button-secondary"
                onClick={() => setCategoryModal(false)}
              >
                Cancel
              </button>
              <button className="menu-button" disabled={saving}>
                {saving ? "Saving..." : "Create category"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
