
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  Eye,
  ChevronDown,
  CalendarDays,
} from "lucide-react";
import "./orders.css";

type OrderStatus =
  | "Pending"
  | "Preparing"
  | "Ready"
  | "Served"
  | "Cancelled";

type PaymentMethod = "M-Pesa" | "Cash" | "Card";

type Order = {
  id: string;
  table: string;
  customer: string;
  items: number;
  total: number;
  payment: PaymentMethod;
  status: OrderStatus;
  time: string;
};

const sampleOrders: Order[] = [
  {
    id: "LOB-1048",
    table: "Table 08",
    customer: "James Mwangi",
    items: 4,
    total: 2450,
    payment: "M-Pesa",
    status: "Preparing",
    time: "10:42 AM",
  },
  {
    id: "LOB-1047",
    table: "Table 03",
    customer: "Grace Wanjiku",
    items: 2,
    total: 1250,
    payment: "Cash",
    status: "Pending",
    time: "10:38 AM",
  },
  {
    id: "LOB-1046",
    table: "Table 12",
    customer: "Peter Kimani",
    items: 5,
    total: 3800,
    payment: "M-Pesa",
    status: "Ready",
    time: "10:31 AM",
  },
  {
    id: "LOB-1045",
    table: "Takeaway",
    customer: "Mary Njeri",
    items: 3,
    total: 1650,
    payment: "Card",
    status: "Served",
    time: "10:24 AM",
  },
  {
    id: "LOB-1044",
    table: "Table 05",
    customer: "David Otieno",
    items: 2,
    total: 980,
    payment: "M-Pesa",
    status: "Cancelled",
    time: "10:16 AM",
  },
  {
    id: "LOB-1043",
    table: "Table 02",
    customer: "Anne Chebet",
    items: 6,
    total: 4200,
    payment: "Cash",
    status: "Preparing",
    time: "10:08 AM",
  },
];

const statuses = [
  "All Orders",
  "Pending",
  "Preparing",
  "Ready",
  "Served",
  "Cancelled",
] as const;

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function OrdersPage() {
  const [search, setSearch] = useState("");
  const [activeStatus, setActiveStatus] =
    useState<(typeof statuses)[number]>("All Orders");

  const filteredOrders = useMemo(() => {
    return sampleOrders.filter((order) => {
      const matchesSearch =
        order.id.toLowerCase().includes(search.toLowerCase()) ||
        order.customer.toLowerCase().includes(search.toLowerCase()) ||
        order.table.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        activeStatus === "All Orders" ||
        order.status === activeStatus;

      return matchesSearch && matchesStatus;
    });
  }, [search, activeStatus]);

  const counts = {
    total: sampleOrders.length,
    pending: sampleOrders.filter(
      (order) => order.status === "Pending"
    ).length,
    preparing: sampleOrders.filter(
      (order) => order.status === "Preparing"
    ).length,
    ready: sampleOrders.filter(
      (order) => order.status === "Ready"
    ).length,
  };

  return (
    <main className="orders-page">
      <div className="orders-heading">
        <div>
          <span className="orders-eyebrow">
            RESTAURANT OPERATIONS
          </span>
          <h1>Orders</h1>
          <p>
            Manage restaurant orders and track their progress.
          </p>
        </div>

        <button className="orders-date-button" type="button">
          <CalendarDays size={17} />
          Today
          <ChevronDown size={15} />
        </button>
      </div>

      <section className="orders-summary">
        <div className="orders-summary-card">
          <span>Total Orders</span>
          <strong>{counts.total}</strong>
          <small>Today's orders</small>
        </div>

        <div className="orders-summary-card">
          <span>Pending</span>
          <strong>{counts.pending}</strong>
          <small>Awaiting confirmation</small>
        </div>

        <div className="orders-summary-card">
          <span>Preparing</span>
          <strong>{counts.preparing}</strong>
          <small>Being prepared</small>
        </div>

        <div className="orders-summary-card">
          <span>Ready</span>
          <strong>{counts.ready}</strong>
          <small>Ready to serve</small>
        </div>
      </section>

      <section className="orders-panel">
        <div className="orders-panel-header">
          <div>
            <h2>All Orders</h2>
            <p>Review and manage customer orders.</p>
          </div>

          <button className="orders-filter-button" type="button">
            <SlidersHorizontal size={16} />
            Filters
          </button>
        </div>

        <div className="orders-toolbar">
          <div className="orders-search">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search order, customer or table..."
            />
          </div>

          <div className="orders-status-filters">
            {statuses.map((status) => (
              <button
                key={status}
                type="button"
                className={
                  activeStatus === status
                    ? "orders-status-filter active"
                    : "orders-status-filter"
                }
                onClick={() => setActiveStatus(status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="orders-table-wrapper">
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Table</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Time</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td className="order-id">{order.id}</td>
                  <td>{order.customer}</td>
                  <td>{order.table}</td>
                  <td>{order.items}</td>
                  <td className="order-total">
                    {formatCurrency(order.total)}
                  </td>
                  <td>{order.payment}</td>
                  <td>
                    <span
                      className={`order-status status-${order.status.toLowerCase()}`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td>{order.time}</td>
                  <td>
                    <button
                      className="order-view-button"
                      type="button"
                      aria-label={`View ${order.id}`}
                    >
                      <Eye size={17} />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={9} className="orders-empty">
                    No orders match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="orders-table-footer">
          Showing {filteredOrders.length} of {sampleOrders.length} orders
        </div>
      </section>
    </main>
  );
}
