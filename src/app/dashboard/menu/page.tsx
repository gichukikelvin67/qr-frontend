
"use client";

import { useMemo, useState } from "react";
import {
  Utensils,
  Eye,
  Plus,
  Search,
  Layers,
  Check,
  X,
  MoreHorizontal,
  Pencil,
  Copy,
  Trash2,
  ImagePlus,
  ChevronDown,
} from "lucide-react";

import DashboardSidebar from "../components/DashboardSidebar";
import DashboardHeader from "../components/DashboardHeader";

import "./menu.css";

type MenuItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  available: boolean;
  image: string;
  description: string;
};

type MenuCategory = {
  name: string;
  image: string;
};

const categoryList: MenuCategory[] = [
  {
    name: "Main Course",
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=160&q=80",
  },
  {
    name: "Starters",
    image:
      "https://images.unsplash.com/photo-1541014741259-de529411b96a?auto=format&fit=crop&w=160&q=80",
  },
  {
    name: "Burgers",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=160&q=80",
  },
  {
    name: "Grills",
    image:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=160&q=80",
  },
  {
    name: "Salads",
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=160&q=80",
  },
  {
    name: "Desserts",
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=160&q=80",
  },
  {
    name: "Drinks",
    image:
      "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=160&q=80",
  },
];

const initialItems: MenuItem[] = [
  {
    id: "1",
    name: "Grilled Beef Steak",
    category: "Main Course",
    price: 1250,
    available: true,
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=85",
    description: "Grilled beef steak served with golden chips.",
  },
  {
    id: "2",
    name: "Chicken & Chips",
    category: "Starters",
    price: 750,
    available: true,
    image:
      "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=600&q=85",
    description: "Crispy chicken served with fresh chips.",
  },
  {
    id: "3",
    name: "Classic Beef Burger",
    category: "Burgers",
    price: 650,
    available: true,
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=85",
    description: "Beef patty, lettuce, tomato and house sauce.",
  },
  {
    id: "4",
    name: "Grilled Chicken Salad",
    category: "Salads",
    price: 550,
    available: true,
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=85",
    description: "Fresh greens topped with grilled chicken.",
  },
  {
    id: "5",
    name: "Creamy Chicken Pasta",
    category: "Main Course",
    price: 850,
    available: true,
    image:
      "https://images.unsplash.com/photo- pasta?auto=format&fit=crop&w=600&q=85",
    description: "Pasta tossed in a creamy chicken sauce.",
  },
  {
    id: "6",
    name: "Chocolate Lava Cake",
    category: "Desserts",
    price: 350,
    available: false,
    image:
      "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=85",
    description: "Warm chocolate cake with a molten centre.",
  },
  {
    id: "7",
    name: "Fresh Mango Juice",
    category: "Drinks",
    price: 350,
    available: true,
    image:
      "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=600&q=85",
    description: "Freshly blended mango juice.",
  },
  {
    id: "8",
    name: "Cappuccino",
    category: "Drinks",
    price: 400,
    available: true,
    image:
      "https://images.unsplash.com/photo- latte?auto=format&fit=crop&w=600&q=85",
    description: "Espresso with steamed milk and foam.",
  },
];

const formatPrice = (price: number) =>
  `KES ${price.toLocaleString("en-KE")}`;

export default function MenuManagementPage() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [items, setItems] = useState(initialItems);
  const [activeCategory, setActiveCategory] = useState("All Items");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Items");
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [openActionId, setOpenActionId] = useState<string | null>(null);

  const availableCount = items.filter(
    (item) => item.available
  ).length;

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory =
        activeCategory === "All Items" ||
        item.category === activeCategory;

      const matchesSearch = item.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All Items" ||
        (statusFilter === "Available" && item.available) ||
        (statusFilter === "Unavailable" && !item.available);

      return (
        matchesCategory &&
        matchesSearch &&
        matchesStatus
      );
    });
  }, [items, activeCategory, search, statusFilter]);

  function openAddForm() {
    setEditingItem(null);
    setShowForm(true);
  }

  function openEditForm(item: MenuItem) {
    setEditingItem(item);
    setShowForm(true);
    setOpenActionId(null);
  }

  function saveItem(item: MenuItem) {
    if (editingItem) {
      setItems((current) =>
        current.map((existing) =>
          existing.id === item.id ? item : existing
        )
      );
    } else {
      setItems((current) => [
        { ...item, id: crypto.randomUUID() },
        ...current,
      ]);
    }

    setShowForm(false);
    setEditingItem(null);
  }

  function duplicateItem(item: MenuItem) {
    setItems((current) => [
      {
        ...item,
        id: crypto.randomUUID(),
        name: `${item.name} (Copy)`,
      },
      ...current,
    ]);

    setOpenActionId(null);
  }

  function deleteItem(item: MenuItem) {
    const confirmed = window.confirm(
      `Delete "${item.name}" from this menu?`
    );

    if (!confirmed) return;

    setItems((current) =>
      current.filter((existing) => existing.id !== item.id)
    );

    setOpenActionId(null);
  }

  function toggleAvailability(id: string) {
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, available: !item.available }
          : item
      )
    );
  }

  return (
    <div
      className={[
        "dashboard-layout",
        "menu-dashboard",
        collapsed ? "dashboard-sidebar-collapsed" : "",
      ].join(" ")}
    >
      <DashboardSidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <main className="dashboard-main">
        <DashboardHeader setMobileOpen={setMobileOpen} />

        <div className="dashboard-content menu-content">
          <header className="menu-heading">
            <div className="menu-heading-icon">
              <Utensils size={28} />
            </div>

            <div className="menu-heading-copy">
              <h2>Menu Management</h2>
              <p>
                Create, update and organise your restaurant
                menu, categories and prices.
              </p>
            </div>

            <div className="menu-heading-actions">
              <button
                type="button"
                className="menu-preview-button"
              >
                <Eye size={17} />
                Preview Menu
              </button>

              <button
                type="button"
                className="menu-add-button"
                onClick={openAddForm}
              >
                <Plus size={19} />
                Add Menu Item
              </button>
            </div>
          </header>

          <section className="menu-summary">
            <article className="menu-summary-card summary-items">
              <div className="summary-icon">
                <Utensils size={23} />
              </div>
              <div>
                <strong>{items.length}</strong>
                <b>Menu Items</b>
                <span>Across all categories</span>
              </div>
            </article>

            <article className="menu-summary-card summary-categories">
              <div className="summary-icon">
                <Layers size={23} />
              </div>
              <div>
                <strong>{categoryList.length}</strong>
                <b>Categories</b>
                <span>Menu sections</span>
              </div>
            </article>

            <article className="menu-summary-card summary-available">
              <div className="summary-icon">
                <Check size={24} />
              </div>
              <div>
                <strong>{availableCount}</strong>
                <b>Available</b>
                <span>Visible to customers</span>
              </div>
            </article>

            <article className="menu-summary-card summary-unavailable">
              <div className="summary-icon">
                <X size={24} />
              </div>
              <div>
                <strong>{items.length - availableCount}</strong>
                <b>Unavailable</b>
                <span>Temporarily hidden</span>
              </div>
            </article>
          </section>

          <div className="menu-category-strip">
            <button
              className={`menu-category-pill ${
                activeCategory === "All Items" ? "active" : ""
              }`}
              onClick={() => setActiveCategory("All Items")}
              type="button"
            >
              All Items
            </button>

            {categoryList.map((category) => (
              <button
                key={category.name}
                type="button"
                className={`menu-category-pill ${
                  activeCategory === category.name ? "active" : ""
                }`}
                onClick={() => setActiveCategory(category.name)}
              >
                <img src={category.image} alt="" />
                <span>{category.name}</span>
              </button>
            ))}
          </div>

          <section className="menu-workspace">
            <div className="menu-main-column">
              <div className="menu-toolbar">
                <label className="menu-search">
                  <Search size={18} />
                  <input
                    type="search"
                    placeholder="Search menu items..."
                    value={search}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                  />
                </label>

                <label className="menu-select-wrap">
                  <span>Category:</span>
                  <select
                    value={activeCategory}
                    onChange={(event) =>
                      setActiveCategory(event.target.value)
                    }
                  >
                    <option>All Items</option>
                    {categoryList.map((category) => (
                      <option key={category.name}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={15} />
                </label>

                <label className="menu-select-wrap status-filter">
                  <span>Status:</span>
                  <select
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value)
                    }
                  >
                    <option>All Items</option>
                    <option>Available</option>
                    <option>Unavailable</option>
                  </select>
                  <ChevronDown size={15} />
                </label>
              </div>

              <div className="menu-food-grid">
                {filteredItems.map((item) => (
                  <article className="menu-food-card" key={item.id}>
                    <div className="menu-food-photo">
                      <img src={item.image} alt={item.name} />

                      <button
                        type="button"
                        className="menu-card-more"
                        aria-label={`Actions for ${item.name}`}
                        onClick={() =>
                          setOpenActionId(
                            openActionId === item.id ? null : item.id
                          )
                        }
                      >
                        <MoreHorizontal size={19} />
                      </button>

                      <span
                        className={`menu-food-status ${
                          item.available ? "is-available" : "is-unavailable"
                        }`}
                      >
                        {item.available
                          ? "Available"
                          : "Unavailable"}
                      </span>

                      {openActionId === item.id && (
                        <div className="menu-card-actions">
                          <button
                            type="button"
                            onClick={() => openEditForm(item)}
                          >
                            <Pencil size={14} /> Edit item
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicateItem(item)}
                          >
                            <Copy size={14} /> Duplicate
                          </button>
                          <button
                            type="button"
                            className="delete-action"
                            onClick={() => deleteItem(item)}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="menu-food-details">
                      <h3>{item.name}</h3>

                      <div className="menu-food-footer">
                        <strong>{formatPrice(item.price)}</strong>

                        <button
                          type="button"
                          className={`menu-switch ${
                            item.available ? "switch-on" : ""
                          }`}
                          aria-label={`Toggle availability for ${item.name}`}
                          aria-pressed={item.available}
                          onClick={() => toggleAvailability(item.id)}
                        >
                          <span />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}

                {filteredItems.length === 0 && (
                  <div className="menu-no-results">
                    <h3>No menu items found</h3>
                    <p>Try another search or category.</p>
                  </div>
                )}
              </div>
            </div>

            <aside className="menu-category-panel">
              <div className="menu-category-panel-heading">
                <div>
                  <Layers size={19} />
                  <h3>Menu Categories</h3>
                </div>

                <button
                  type="button"
                  aria-label="Add category"
                  onClick={() =>
                    window.alert(
                      "Category creation will be connected to your category API."
                    )
                  }
                >
                  <Plus size={19} />
                </button>
              </div>

              <div className="menu-category-list">
                {categoryList.map((category) => {
                  const count = items.filter(
                    (item) => item.category === category.name
                  ).length;

                  return (
                    <div
                      className="menu-category-row"
                      key={category.name}
                    >
                      <img src={category.image} alt="" />

                      <div>
                        <strong>{category.name}</strong>
                        <span>{count} items</span>
                      </div>

                      <button
                        type="button"
                        aria-label={`Manage ${category.name}`}
                        onClick={() =>
                          setActiveCategory(category.name)
                        }
                      >
                        <MoreHorizontal size={18} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </aside>
          </section>

          <p className="menu-demo-disclaimer">
            Sample menu records are shown for layout preview.
          </p>
        </div>
      </main>

      {showForm && (
        <MenuItemForm
          item={editingItem}
          categories={categoryList.map((category) => category.name)}
          onClose={() => setShowForm(false)}
          onSave={saveItem}
        />
      )}
    </div>
  );
}

function MenuItemForm({
  item,
  categories,
  onClose,
  onSave,
}: {
  item: MenuItem | null;
  categories: string[];
  onClose: () => void;
  onSave: (item: MenuItem) => void;
}) {
  const [name, setName] = useState(item?.name ?? "");
  const [category, setCategory] = useState(
    item?.category ?? categories[0]
  );
  const [price, setPrice] = useState(
    item ? String(item.price) : ""
  );
  const [description, setDescription] = useState(
    item?.description ?? ""
  );
  const [image, setImage] = useState(item?.image ?? "");
  const [available, setAvailable] = useState(
    item?.available ?? true
  );

  function submitForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    onSave({
      id: item?.id ?? "",
      name: name.trim(),
      category,
      price: Number(price),
      description: description.trim(),
      image: image.trim(),
      available,
    });
  }

  return (
    <div className="menu-modal-backdrop" onClick={onClose}>
      <section
        className="menu-item-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="menu-item-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="menu-modal-header">
          <div>
            <span>MENU ITEM</span>
            <h2 id="menu-item-modal-title">
              {item ? "Edit Menu Item" : "Add Menu Item"}
            </h2>
          </div>

          <button type="button" onClick={onClose}>
            <X size={20} />
          </button>
        </header>

        <form onSubmit={submitForm}>
          <label className="menu-image-field">
            <ImagePlus size={25} />
            <span>Food image URL</span>
            <input
              type="url"
              value={image}
              onChange={(event) => setImage(event.target.value)}
              placeholder="https://..."
            />
          </label>

          <label>
            Item name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              maxLength={120}
              placeholder="e.g. Grilled Beef Steak"
            />
          </label>

          <div className="menu-form-row">
            <label>
              Category
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                {categories.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>

            <label>
              Price (KES)
              <input
                type="number"
                min="0"
                step="1"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                required
              />
            </label>
          </div>

          <label>
            Description
            <textarea
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              rows={3}
              maxLength={500}
              placeholder="Describe the dish..."
            />
          </label>

          <label className="menu-availability-field">
            <span>
              <strong>Available to customers</strong>
              <small>Customers can order this item.</small>
            </span>

            <button
              type="button"
              className={`menu-switch ${
                available ? "switch-on" : ""
              }`}
              aria-pressed={available}
              onClick={() => setAvailable((value) => !value)}
            >
              <span />
            </button>
          </label>

          <footer className="menu-modal-footer">
            <button type="button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="menu-add-button">
              {item ? "Save Changes" : "Create Menu Item"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
