"use client";

import { useMemo, useState } from "react";
import {
  Clock3,
  Search,
  CheckCircle2,
  ChefHat,
  Flame,
  RefreshCw,
} from "lucide-react";
import "./production-board.css";

type Station = "KITCHEN" | "BAR";
type OrderStatus = "NEW" | "PREPARING" | "READY";

type OrderItem = {
  name: string;
  quantity: number;
  notes?: string;
};

type ProductionOrder = {
  id: string;
  orderNumber: string;
  table: string;
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
};

const initialKitchenOrders: ProductionOrder[] = [
  {
    id: "k1",
    orderNumber: "ORD-1048",
    table: "Table 04",
    createdAt: "2 min ago",
    status: "NEW",
    items: [
      { name: "Nyama Choma", quantity: 2 },
      { name: "Chips", quantity: 1 },
      { name: "Kachumbari", quantity: 2 },
    ],
  },
  {
    id: "k2",
    orderNumber: "ORD-1049",
    table: "Table 08",
    createdAt: "5 min ago",
    status: "PREPARING",
    items: [
      { name: "Chicken Burger", quantity: 2 },
      { name: "French Fries", quantity: 2 },
      { name: "Extra Cheese", quantity: 1, notes: "On the side" },
    ],
  },
  {
    id: "k3",
    orderNumber: "ORD-1050",
    table: "Table 02",
    createdAt: "8 min ago",
    status: "READY",
    items: [
      { name: "Beef Steak", quantity: 1 },
      { name: "Mashed Potatoes", quantity: 1 },
    ],
  },
];

const initialBarOrders: ProductionOrder[] = [
  {
    id: "b1",
    orderNumber: "ORD-1051",
    table: "Table 03",
    createdAt: "1 min ago",
    status: "NEW",
    items: [
      { name: "Fresh Passion Juice", quantity: 2 },
      { name: "Soda", quantity: 1 },
    ],
  },
  {
    id: "b2",
    orderNumber: "ORD-1052",
    table: "Table 06",
    createdAt: "4 min ago",
    status: "PREPARING",
    items: [
      { name: "Iced Coffee", quantity: 1 },
      { name: "Mango Smoothie", quantity: 2 },
    ],
  },
  {
    id: "b3",
    orderNumber: "ORD-1053",
    table: "Table 01",
    createdAt: "7 min ago",
    status: "READY",
    items: [
      { name: "Lemonade", quantity: 2 },
      { name: "Water", quantity: 1 },
    ],
  },
];

const statusLabels: Record<OrderStatus, string> = {
  NEW: "New orders",
  PREPARING: "Preparing",
  READY: "Ready",
};

const nextStatus: Record<OrderStatus, OrderStatus | null> = {
  NEW: "PREPARING",
  PREPARING: "READY",
  READY: null,
};

export default function ProductionBoard({
  station,
}: {
  station: Station;
}) {
  const isKitchen = station === "KITCHEN";

  const [orders, setOrders] = useState<ProductionOrder[]>(
    isKitchen ? initialKitchenOrders : initialBarOrders
  );

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<
    "ALL" | OrderStatus
  >("ALL");

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        order.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
        order.table.toLowerCase().includes(search.toLowerCase()) ||
        order.items.some((item) =>
          item.name.toLowerCase().includes(search.toLowerCase())
        );

      const matchesFilter =
        activeFilter === "ALL" || order.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [orders, search, activeFilter]);

  const counts = {
    NEW: orders.filter((order) => order.status === "NEW").length,
    PREPARING: orders.filter(
      (order) => order.status === "PREPARING"
    ).length,
    READY: orders.filter((order) => order.status === "READY").length,
  };

  function updateOrder(orderId: string) {
    setOrders((currentOrders) =>
      currentOrders.map((order) => {
        if (order.id !== orderId) return order;

        const next = nextStatus[order.status];

        return next ? { ...order, status: next } : order;
      })
    );
  }

  function resetDemo() {
    setOrders(isKitchen ? initialKitchenOrders : initialBarOrders);
    setSearch("");
    setActiveFilter("ALL");
  }

  return (
    <main className="production-page">
      <header className="production-header">
        <div>
          <p className="production-eyebrow">LOBII OPERATIONS</p>

          <h1>{isKitchen ? "Kitchen Display" : "Bar Display"}</h1>

          <p className="production-subtitle">
            {isKitchen
              ? "Manage food preparation and kitchen orders."
              : "Manage drinks, beverages and bar orders."}
          </p>
        </div>

        <button
          type="button"
          className="production-reset"
          onClick={resetDemo}
        >
          <RefreshCw size={16} />
          Reset demo
        </button>
      </header>

      <section className="production-stats">
        <article className="production-stat">
          <span className="production-stat-label">New orders</span>
          <strong>{counts.NEW}</strong>
          <span className="production-stat-icon stat-new">
            <Clock3 size={19} />
          </span>
        </article>

        <article className="production-stat">
          <span className="production-stat-label">In preparation</span>
          <strong>{counts.PREPARING}</strong>
          <span className="production-stat-icon stat-preparing">
            {isKitchen ? <ChefHat size={19} /> : <Flame size={19} />}
          </span>
        </article>

        <article className="production-stat">
          <span className="production-stat-label">Ready to serve</span>
          <strong>{counts.READY}</strong>
          <span className="production-stat-icon stat-ready">
            <CheckCircle2 size={19} />
          </span>
        </article>
      </section>

      <section className="production-toolbar">
        <div className="production-search">
          <Search size={17} />
          <input
            type="search"
            placeholder="Search order, table or item..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="production-filters">
          {(["ALL", "NEW", "PREPARING", "READY"] as const).map(
            (filter) => (
              <button
                key={filter}
                type="button"
                className={
                  activeFilter === filter ? "filter-active" : ""
                }
                onClick={() => setActiveFilter(filter)}
              >
                {filter === "ALL" ? "All orders" : statusLabels[filter]}
              </button>
            )
          )}
        </div>
      </section>

      <section className="production-board">
        {(["NEW", "PREPARING", "READY"] as const).map((status) => {
          const columnOrders = filteredOrders.filter(
            (order) => order.status === status
          );

          return (
            <div className="production-column" key={status}>
              <div className="production-column-header">
                <div className="production-column-title">
                  <span className={`status-dot dot-${status.toLowerCase()}`} />
                  <h2>{statusLabels[status]}</h2>
                </div>

                <span className="production-count">
                  {columnOrders.length}
                </span>
              </div>

              <div className="production-tickets">
                {columnOrders.length === 0 ? (
                  <div className="production-empty">
                    No orders in this column
                  </div>
                ) : (
                  columnOrders.map((order) => (
                    <article
                      className="production-ticket"
                      key={order.id}
                    >
                      <div className="ticket-top">
                        <div>
                          <strong>{order.orderNumber}</strong>
                          <span>{order.table}</span>
                        </div>

                        <span className="ticket-time">
                          <Clock3 size={13} />
                          {order.createdAt}
                        </span>
                      </div>

                      <div className="ticket-items">
                        {order.items.map((item, index) => (
                          <div className="ticket-item" key={index}>
                            <span className="item-quantity">
                              {item.quantity}×
                            </span>

                            <div>
                              <p>{item.name}</p>
                              {item.notes && (
                                <small>{item.notes}</small>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="ticket-footer">
                        <span className={`ticket-status status-${status.toLowerCase()}`}>
                          {statusLabels[status]}
                        </span>

                        {nextStatus[status] && (
                          <button
                            type="button"
                            onClick={() => updateOrder(order.id)}
                          >
                            {status === "NEW"
                              ? "Start preparing"
                              : "Mark ready"}
                          </button>
                        )}

                        {status === "READY" && (
                          <span className="ticket-complete">
                            <CheckCircle2 size={15} />
                            Complete
                          </span>
                        )}
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </section>

      <p className="production-demo-note">
        Demo data only — orders are not yet connected to the live backend.
      </p>
    </main>
  );
}