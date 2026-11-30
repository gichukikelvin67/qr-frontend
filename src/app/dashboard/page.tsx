
"use client";

import { useMemo, useState } from "react";
import {
  ShoppingBag,
  Banknote,
  Armchair,
  Clock3,
  MoreHorizontal,
  ChefHat,
  Timer,
  RefreshCw,
} from "lucide-react";

import DashboardSidebar from "./components/DashboardSidebar";
import DashboardHeader from "./components/DashboardHeader";
import { useDashboard } from "@/hooks/use-dashboard";

import "./dashboard.css";

function formatCurrency(value: number | string | null | undefined) {
  const amount = Number(value ?? 0);

  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getKenyaDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function getStatusClass(status: string) {
  return status.toLowerCase().replaceAll("_", "-").replaceAll(" ", "-");
}

export default function DashboardPage() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const {
    tables,
    orders,
    kitchenQueue,
    barQueue,
    salesTrends,
    loading,
    refreshing,
    error,
    refresh,
  } = useDashboard();


  const today = getKenyaDate();

  const todayOrders = useMemo(
    () =>
      orders.filter(
        (order) =>
          new Intl.DateTimeFormat("en-CA", {
            timeZone: "Africa/Nairobi",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          }).format(new Date(order.createdAt)) === today
      ),
    [orders, today]
  );

  const todayTrend = salesTrends.find(
    (trend) => trend.date.slice(0, 10) === today
  );

  const occupiedTables = tables.filter(
    (table) => table.status === "OCCUPIED"
  ).length;

  const availableTables = tables.filter(
    (table) => table.status === "AVAILABLE"
  ).length;

  const reservedTables = tables.filter(
    (table) => table.status === "RESERVED"
  ).length;

  const totalTables = tables.length;

  const occupancy =
    totalTables > 0
      ? Math.round((occupiedTables / totalTables) * 100)
      : 0;

  const activeOrders = orders.filter(
    (order) =>
      !["SERVED", "CANCELLED"].includes(order.status)
  ).length;

  const pendingItems = [...kitchenQueue, ...barQueue].filter(
    (item) =>
      item.preparationStatus === "PENDING" ||
      item.preparationStatus === "PREPARING"
  ).length;

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const queueItems = [...kitchenQueue, ...barQueue]
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime()
    )
    .slice(0, 6);

  const maxRevenue = Math.max(
    ...salesTrends.map((trend) => trend.netRevenue),
    1
  );

  const stats = [
    {
      title: "Today's Net Revenue",
      value: formatCurrency(todayTrend?.netRevenue ?? 0),
      description: "Net revenue recorded today",
      icon: Banknote,
    },
    {
      title: "Orders Today",
      value: todayOrders.length.toLocaleString("en-KE"),
      description: "Orders created today",
      icon: ShoppingBag,
    },
    {
      title: "Table Occupancy",
      value: `${occupiedTables} / ${totalTables}`,
      description: `${occupancy}% currently occupied`,
      icon: Armchair,
    },
    {
      title: "Active Orders",
      value: activeOrders.toLocaleString("en-KE"),
      description: `${pendingItems} items in kitchen and bar`,
      icon: Clock3,
    },
  ];

  return (
    <div
      className={[
        "dashboard-layout",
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

        <div className="dashboard-content">
          <div className="dashboard-page-heading">
            <div>
              <h2>Overview</h2>
              <p>
                Monitor your restaurant&apos;s performance and activity.
              </p>
            </div>

            <button
              className="dashboard-date-button"
              onClick={() => void refresh()}
              disabled={loading || refreshing}
            >
              <RefreshCw 
              size={15}
              className={refreshing ? "refresh-icon-spinning": ""}
               />
               {refreshing ? "Refreshing...": "Refresh"}
              
            </button>
          </div>

          {error && (
            <div className="dashboard-error" role="alert">
              <p>{error}</p>
              <button onClick={() => void refresh()}>
                
              </button>
            </div>
          )}

          {loading ? (
            <div className="dashboard-loading">
              Loading restaurant data...
            </div>
          ) : (
            <>
              {/* Live summary cards */}
              <section className="dashboard-stats">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <article className="stat-card" key={stat.title}>
                      <div className="stat-card-top">
                        <span>{stat.title}</span>

                        <div className="stat-icon">
                          <Icon size={20} />
                        </div>
                      </div>

                      <h3>{stat.value}</h3>

                      <div className="stat-change stat-change-neutral">
                        <span>{stat.description}</span>
                      </div>
                    </article>
                  );
                })}
              </section>

              {/* Main dashboard grid */}
              <section className="dashboard-grid">
                {/* Sales overview */}
                <article className="dashboard-panel sales-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Sales Overview</h3>
                      <p>Net revenue from recorded payments</p>
                    </div>

                    <button
                      className="panel-menu-button"
                      onClick={() => void refresh()}
                      aria-label="Refresh sales data"
                    >
                      <MoreHorizontal size={20} />
                    </button>
                  </div>

                  {salesTrends.length === 0 ? (
                    <div className="dashboard-empty">
                      No sales trend data is available yet.
                    </div>
                  ) : (
                    <div className="sales-chart-placeholder">
                      <div className="chart-y-labels">
                        <span>{formatCurrency(maxRevenue)}</span>
                        <span>{formatCurrency(maxRevenue * 0.75)}</span>
                        <span>{formatCurrency(maxRevenue * 0.5)}</span>
                        <span>{formatCurrency(maxRevenue * 0.25)}</span>
                        <span>KES 0</span>
                      </div>

                      <div className="chart-bars">
                        {salesTrends.map((trend) => {
                          const height =
                            maxRevenue > 0
                              ? (trend.netRevenue / maxRevenue) * 100
                              : 0;

                          return (
                            <div
                              className="chart-bar-column"
                              key={trend.date}
                              title={`${trend.date}: ${formatCurrency(
                                trend.netRevenue
                              )}`}
                            >
                              <div
                                className="chart-bar"
                                style={{
                                  height: `${Math.max(height, 0)}%`,
                                }}
                              />

                              <span>
                                {new Date(
                                  `${trend.date.slice(0, 10)}T12:00:00`
                                ).toLocaleDateString("en-KE", {
                                  weekday: "short",
                                  timeZone: "Africa/Nairobi",
                                })}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <p className="chart-note">
                    Revenue values are loaded from the analytics API.
                  </p>
                </article>

                {/* Table status */}
                <article className="dashboard-panel table-status-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Table Status</h3>
                      <p>Current seating activity</p>
                    </div>

                    <button
                      className="panel-menu-button"
                      onClick={() => void refresh()}
                      aria-label="Refresh table status"
                    >
                      <MoreHorizontal size={20} />
                    </button>
                  </div>

                  {totalTables === 0 ? (
                    <div className="dashboard-empty">
                      No restaurant tables have been configured.
                    </div>
                  ) : (
                    <div className="table-status-content">
                      <div
                        className="occupancy-ring"
                        style={{
                          background: `conic-gradient(
                            var(--blue, #243f78) ${occupancy}%,
                            var(--border, #e4e6eb) ${occupancy}% 100%
                          )`,
                        }}
                      >
                        <div>
                          <strong>{occupancy}%</strong>
                          <span>Occupied</span>
                        </div>
                      </div>

                      <div className="table-legend">
                        <div>
                          <span className="legend-dot occupied" />
                          <span>Occupied</span>
                          <strong>{occupiedTables}</strong>
                        </div>

                        <div>
                          <span className="legend-dot available" />
                          <span>Available</span>
                          <strong>{availableTables}</strong>
                        </div>

                        <div>
                          <span className="legend-dot reserved" />
                          <span>Reserved</span>
                          <strong>{reservedTables}</strong>
                        </div>
                      </div>
                    </div>
                  )}
                </article>

                {/* Recent orders */}
                <article className="dashboard-panel orders-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Recent Orders</h3>
                      <p>Latest orders from your restaurant</p>
                    </div>

                    <button
                      className="text-action"
                      onClick={() => void refresh()}
                    >
                      Refresh
                    </button>
                  </div>

                  <div className="orders-table-wrapper">
                    <table className="orders-table">
                      <thead>
                        <tr>
                          <th>Order</th>
                          <th>Table</th>
                          <th>Items</th>
                          <th>Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {recentOrders.length === 0 ? (
                          <tr>
                            <td colSpan={5}>
                              No orders have been recorded yet.
                            </td>
                          </tr>
                        ) : (
                          recentOrders.map((order) => {
                            const itemNames = order.items
                              .map(
                                (item) =>
                                  `${item.quantity} × ${item.itemName}`
                              )
                              .join(", ");

                            const tableNumber =
                              order.session?.table?.tableNumber ?? "—";

                            return (
                              <tr key={order.id}>
                                <td>{order.orderNumber}</td>
                                <td>{tableNumber}</td>
                                <td>{itemNames || "No items"}</td>
                                <td>
                                  {formatCurrency(order.totalAmount)}
                                </td>
                                <td>
                                  <span
                                    className={`order-status status-${getStatusClass(
                                      order.status
                                    )}`}
                                  >
                                    {order.status.replaceAll("_", " ")}
                                  </span>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </article>

                {/* Kitchen and bar queue */}
                <article className="dashboard-panel kitchen-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Kitchen & Bar Queue</h3>
                      <p>Current preparation activity</p>
                    </div>

                    <ChefHat size={21} />
                  </div>

                  <div className="kitchen-order-list">
                    {queueItems.length === 0 ? (
                      <div className="dashboard-empty">
                        No items are currently in the preparation queue.
                      </div>
                    ) : (
                      queueItems.map((item) => (
                        <div className="kitchen-order" key={item.id}>
                          <div className="kitchen-order-info">
                            <strong>
                              {item.order.orderNumber}
                            </strong>

                            <span>
                              {item.quantity} × {item.itemName}
                            </span>

                            <small>
                              {item.station} ·{" "}
                              {item.preparationStatus.replaceAll(
                                "_",
                                " "
                              )}
                            </small>
                          </div>

                          <div className="kitchen-order-time">
                            <Timer size={14} />
                            <span>{formatDate(item.createdAt)}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <button
                    className="kitchen-view-button"
                    onClick={() => void refresh()}
                  >
                    <RefreshCw size={16} />
                    Refresh queue
                  </button>
                </article>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
