
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest, ApiError } from "@/lib/api";
import "./orders.css";

import {
  ClipboardList,
  ChefHat,
  CircleCheck,
  ConciergeBell,
  Martini,
  RefreshCw,
  Clock3,
} from "lucide-react";

type OrderStatus =
  | "PENDING"
  | "ACCEPTED"
  | "PREPARING"
  | "READY"
  | "SERVED"
  | "CANCELLED";

type OrderFilter = "ALL" | OrderStatus;

type OrderItem = {
  id: string;
  itemName: string;
  quantity: number;
  unitPrice: string | number;
  lineTotal: string | number;
  station: "KITCHEN" | "BAR";
  preparationStatus?: string;
  notes?: string | null;
};

type Order = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  source: string;
  total: string | number;
  createdAt: string;
  notes?: string | null;
  items: OrderItem[];
  session?: {
    table?: {
      tableNumber: string | number;
    } | null;
  } | null;
};

type OrdersResponse = {
  success: boolean;
  count: number;
  data: Order[];
};

type OrderResponse = {
  success: boolean;
  data: Order;
};

const statusLabels: Record<OrderStatus, string> = {
  PENDING: "Pending",
  ACCEPTED: "Accepted",
  PREPARING: "Preparing",
  READY: "Ready",
  SERVED: "Served",
  CANCELLED: "Cancelled",
};

const filters: OrderFilter[] = [
  "ALL",
  "PENDING",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "SERVED",
  "CANCELLED",
];

const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  PENDING: "ACCEPTED",
  ACCEPTED: "PREPARING",
  PREPARING: "READY",
  READY: "SERVED",
};

function formatMoney(value: string | number): string {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "—";
  }

  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleTimeString("en-KE", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getOrderItemsCount(order: Order): number {
  return order.items.reduce(
    (total, item) => total + item.quantity,
    0
  );
}

export default function OrdersClient() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeFilter, setActiveFilter] =
    useState<OrderFilter>("ALL");
  const [search, setSearch] = useState("");
  const [selectedOrderId, setSelectedOrderId] =
    useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [updatingOrderId, setUpdatingOrderId] =
    useState<string | null>(null);

  const loadOrders = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await apiRequest<OrdersResponse>(
        "/orders",
        {
          method: "GET",
        }
      );

      if (!Array.isArray(response.data)) {
        throw new Error("The orders response is invalid.");
      }

      setOrders(response.data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Unable to load orders."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const filteredOrders = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesStatus =
        activeFilter === "ALL" ||
        order.status === activeFilter;

      const tableNumber =
        order.session?.table?.tableNumber ?? "";

      const matchesSearch =
        !normalizedSearch ||
        order.orderNumber.toLowerCase().includes(normalizedSearch) ||
        String(tableNumber).toLowerCase().includes(normalizedSearch) ||
        order.source.toLowerCase().includes(normalizedSearch);

      return matchesStatus && matchesSearch;
    });
  }, [orders, activeFilter, search]);

  const selectedOrder = orders.find(
    (order) => order.id === selectedOrderId
  );

  const activeOrders = orders.filter(
    (order) =>
      !["SERVED", "CANCELLED"].includes(order.status)
  ).length;

  const preparingOrders = orders.filter(
    (order) => order.status === "PREPARING"
  ).length;

  const readyOrders = orders.filter(
    (order) => order.status === "READY"
  ).length;

  const servedToday = orders.filter((order) => {
    if (order.status !== "SERVED") {
      return false;
    }

    const orderDate = new Date(order.createdAt);
    const today = new Date();

    return (
      orderDate.getFullYear() === today.getFullYear() &&
      orderDate.getMonth() === today.getMonth() &&
      orderDate.getDate() === today.getDate()
    );
  }).length;

  async function handleStatusUpdate(order: Order) {
    const targetStatus = nextStatus[order.status];

    if (!targetStatus) {
      return;
    }

    setUpdatingOrderId(order.id);
    setError("");

    try {
      await apiRequest<OrderResponse>(
        `/orders/${encodeURIComponent(order.id)}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status: targetStatus,
          }),
        }
      );

      await loadOrders(true);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to update the order status."
      );
    } finally {
      setUpdatingOrderId(null);
    }
  }

  const kitchenOrders = orders.filter(
    (order) =>
      !["SERVED", "CANCELLED"].includes(order.status) &&
      order.items.some((item) => item.station === "KITCHEN")
  );

  const barOrders = orders.filter(
    (order) =>
      !["SERVED", "CANCELLED"].includes(order.status) &&
      order.items.some((item) => item.station === "BAR")
  );

  return (
    <main className="lobii-orders">
      <header className="orders-header">
        <div>
          <p className="orders-eyebrow">
            RESTAURANT MANAGEMENT
          </p>

          <h1>Orders</h1>

          <p className="orders-description">
            Manage dine-in, QR and takeaway orders.
          </p>
        </div>

        <div className="orders-header-actions">
          <input
            className="orders-search"
            type="search"
            placeholder="Search order, table or source..."
            aria-label="Search orders"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <button
            className="orders-primary-button"
            type="button"
            onClick={() => void loadOrders(true)}
            disabled={refreshing}
          >
            <RefreshCw size={15} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </header>

      {error && (
        <div className="orders-error" role="alert">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadOrders(true)}
          >
            Try again
          </button>
        </div>
      )}

      <section className="orders-summary">
        <article className="orders-summary-card">
          <div className="orders-stat-icon active-icon">
            <ClipboardList size={22} />
          </div>
          <div className="orders-stat-content">
            <span>Active Orders</span>
            <strong>{loading ? "—" : activeOrders}</strong>
          </div>
        </article>

        <article className="orders-summary-card">
          <div className="orders-stat-icon preparing-icon">
            <ChefHat size={22} />
          </div>
          <div className="orders-stat-content">
            <span>Preparing</span>
            <strong>{loading ? "—" : preparingOrders}</strong>
          </div>
        </article>

        <article className="orders-summary-card">
          <div className="orders-stat-icon ready-icon">
            <CircleCheck size={22} />
          </div>
          <div className="orders-stat-content">
            <span>Ready</span>
            <strong>{loading ? "—" : readyOrders}</strong>
          </div>
        </article>

        <article className="orders-summary-card">
          <div className="orders-stat-icon served-icon">
            <ConciergeBell size={22} />
          </div>
          <div className="orders-stat-content">
            <span>Served Today</span>
            <strong>{loading ? "—" : servedToday}</strong>
          </div>
        </article>
      </section>

      <section className="orders-workspace">
        <div className="orders-main-column">
          <section className="orders-list-panel">
            <div className="orders-filter-bar">
              {filters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={
                    activeFilter === filter
                      ? "orders-filter active"
                      : "orders-filter"
                  }
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter === "ALL"
                    ? "All Orders"
                    : statusLabels[filter]}
                </button>
              ))}
            </div>

            <div className="orders-table-wrapper">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Table</th>
                    <th>Type</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Time</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7}>
                        <div className="orders-empty-state">
                          <p>Loading restaurant orders...</p>
                        </div>
                      </td>
                    </tr>
                  ) : filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7}>
                        <div className="orders-empty-state">
                          <h3>
                            {orders.length === 0
                              ? "No orders yet"
                              : "No matching orders"}
                          </h3>
                          <p>
                            {orders.length === 0
                              ? "Orders received by your restaurant will appear here."
                              : "Try another search or status filter."}
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => (
                      <tr
                        key={order.id}
                        className={
                          selectedOrderId === order.id
                            ? "orders-row-selected"
                            : ""
                        }
                        onClick={() => setSelectedOrderId(order.id)}
                      >
                        <td>{order.orderNumber}</td>
                        <td>
                          {order.session?.table?.tableNumber ?? "—"}
                        </td>
                        <td>{order.source}</td>
                        <td>{getOrderItemsCount(order)}</td>
                        <td>{formatMoney(order.total)}</td>
                        <td>
                          <span
                            className={`orders-status status-${order.status.toLowerCase()}`}
                          >
                            {statusLabels[order.status] ?? order.status}
                          </span>
                        </td>
                        <td>{formatTime(order.createdAt)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <div className="orders-queues">
            <section className="orders-queue-panel">
              <h2 className="orders-queue-heading">
                <ChefHat size={22} />
                Kitchen Queue
              </h2>

              {loading ? (
                <p>Loading kitchen orders...</p>
              ) : kitchenOrders.length === 0 ? (
                <p>No active kitchen orders.</p>
              ) : (
                <ul className="orders-queue-list">
                  {kitchenOrders.map((order) => (
                    <li key={order.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedOrderId(order.id)}
                      >
                        <strong>{order.orderNumber}</strong>
                        <span>{statusLabels[order.status]}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="orders-queue-panel">
              <h2 className="orders-queue-heading">
                <Martini size={22} />
                Bar Queue
              </h2>

              {loading ? (
                <p>Loading bar orders...</p>
              ) : barOrders.length === 0 ? (
                <p>No active bar orders.</p>
              ) : (
                <ul className="orders-queue-list">
                  {barOrders.map((order) => (
                    <li key={order.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedOrderId(order.id)}
                      >
                        <strong>{order.orderNumber}</strong>
                        <span>{statusLabels[order.status]}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>

        <aside className="orders-detail-panel">
          {selectedOrder ? (
            <div className="orders-detail-content">
              <h2>Order Details</h2>

              <p className="orders-detail-number">
                {selectedOrder.orderNumber}
              </p>

              <p>
                Table:{" "}
                {selectedOrder.session?.table?.tableNumber ?? "—"}
              </p>

              <p>
                Status: {statusLabels[selectedOrder.status]}
              </p>

              <p>
                Total: {formatMoney(selectedOrder.total)}
              </p>

              <h3>Items</h3>

              {selectedOrder.items.length === 0 ? (
                <p>No item details available.</p>
              ) : (
                <ul className="orders-detail-items">
                  {selectedOrder.items.map((item) => (
                    <li key={item.id}>
                      <span>
                        {item.quantity} × {item.itemName}
                      </span>
                      <strong>{formatMoney(item.lineTotal)}</strong>
                    </li>
                  ))}
                </ul>
              )}

              {nextStatus[selectedOrder.status] && (
                <button
                  type="button"
                  className="orders-primary-button orders-status-action"
                  disabled={updatingOrderId === selectedOrder.id}
                  onClick={() => void handleStatusUpdate(selectedOrder)}
                >
                  {updatingOrderId === selectedOrder.id
                    ? "Updating..."
                    : `Move to ${statusLabels[nextStatus[selectedOrder.status]!]}`}
                </button>
              )}
            </div>
          ) : (
            <div className="orders-detail-empty">
              <h2>Order Details</h2>
              <p>
                Select an order to view its items, table,
                payment information and available actions.
              </p>
            </div>
          )}
        </aside>
      </section>
    </main>
  );
}
