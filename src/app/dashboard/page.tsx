
"use client";

import { useEffect, useState } from "react";
import {
  ShoppingBag,
  CreditCard,
  Users,
  Utensils,
  ChefHat,
  Clock,
  ArrowUpRight,
  QrCode,
  ClipboardList,
  Package,
} from "lucide-react";

import {
  getAnalyticsOverview,
  type AnalyticsOverview,
} from "@/services/analytics.service";

import {
  getRecentOrders,
  type RecentOrder,
} from "@/services/orders.service";

import "./dashboard-overview.css";

const currencyFormatter = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  maximumFractionDigits: 2,
});

export default function DashboardPage() {
  const [analytics, setAnalytics] =
    useState<AnalyticsOverview | null>(null);
    const [recentOrders, setRecentOrders] =
  useState<RecentOrder[]>([]);

const [ordersLoading, setOrdersLoading] = useState(true);

const [ordersError, setOrdersError] =
  useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboardDate, setDashboardDate] = useState("");

  useEffect(() => {
    let active = true;
    setDashboardDate(
  new Date().toLocaleDateString("en-KE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
);

    async function loadAnalytics() {
      try {
        setLoading(true);
        setError(null);

        const data = await getAnalyticsOverview();

        if (active) {
          setAnalytics(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load restaurant analytics."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAnalytics();

    async function loadRecentOrders() {
  try {
    setOrdersLoading(true);
    setOrdersError(null);

    const data = await getRecentOrders();

    if (active) {
      setRecentOrders(data);
    }
  } catch (err) {
    if (active) {
      setOrdersError(
        err instanceof Error
          ? err.message
          : "Unable to load recent orders."
      );
    }
  } finally {
    if (active) {
      setOrdersLoading(false);
    }
  }
}

loadRecentOrders();


    return () => {
      active = false;
    };
  }, []);


  const ordersValue = loading
    ? "..."
    : error
      ? "—"
      : analytics?.orders.total.toLocaleString("en-KE") ?? "—";

  const paymentsValue = loading
    ? "..."
    : error
      ? "—"
      : currencyFormatter.format(
          analytics?.revenue.grossPayments ?? 0
        );

  return (
    <div className="lobii-overview">
      <header className="lobii-overview-header">
        <div>
          <p className="lobii-eyebrow">LOBII MANAGEMENT</p>

          <h1>Restaurant Overview</h1>

          <p className="lobii-header-description">
            Manage your restaurant operations from one
            organized workspace.
          </p>
        </div>

        <div className="lobii-header-actions">
         <span className="lobii-date">
  {dashboardDate || "—"}
</span>
        </div>
      </header>

      <section className="lobii-welcome-banner">
        <div className="lobii-banner-content">
          <span className="lobii-banner-label">
            RESTAURANT MANAGEMENT
          </span>

          <h2>Welcome to LOBII</h2>

          <p>
            Your restaurant operations, organized in one
            powerful management platform.
          </p>

          <a
            href="/dashboard/orders"
            className="lobii-banner-button"
          >
            View Orders
            <ArrowUpRight size={16} />
          </a>
        </div>

        <div className="lobii-banner-image">
          <img
            src="/images/restaurant-banner.jpg"
            alt="Restaurant dining experience"
          />
        </div>
      </section>

      <section className="lobii-summary-grid">
        <SummaryCard
          title="Total Orders"
          value={ordersValue}
          description={
            loading
              ? "Loading order data..."
              : error
                ? "Order data unavailable"
                : "Orders recorded in the selected period"
          }
          icon={<ShoppingBag size={21} />}
        />

        <SummaryCard
          title="Payments"
          value={paymentsValue}
          description={
            loading
              ? "Loading payment data..."
              : error
                ? "Payment data unavailable"
                : "Verified completed payments"
          }
          icon={<CreditCard size={21} />}
        />

        <SummaryCard
          title="Customers"
          value="—"
          description="Customer analytics not connected"
          icon={<Users size={21} />}
        />

        <SummaryCard
          title="Menu Items"
          value="—"
          description="Menu analytics not connected"
          icon={<Utensils size={21} />}
        />
      </section>

      {error && (
        <div className="lobii-analytics-error" role="alert">
          <strong>Analytics could not be loaded.</strong>
          <p>{error}</p>
        </div>
      )}

      <section className="lobii-dashboard-grid">
        <div className="lobii-panel">
          <div className="lobii-panel-heading">
            <div>
              <h3>Recent Orders</h3>
              <p>Latest restaurant orders</p>
            </div>

            <a href="/dashboard/orders">
              View all <ArrowUpRight size={15} />
            </a>
          </div>

         
<div className="lobii-recent-orders">
  {ordersLoading ? (
    <div className="lobii-empty-state compact">
      <p>Loading recent orders...</p>
    </div>
  ) : ordersError ? (
    <div className="lobii-empty-state compact">
      <p>{ordersError}</p>
    </div>
  ) : recentOrders.length === 0 ? (
    <div className="lobii-empty-state">
      <div className="lobii-empty-icon">
        <ShoppingBag size={24} />
      </div>

      <h4>No orders yet</h4>

      <p>
        Recent orders will appear here when your
        restaurant receives orders.
      </p>
    </div>
  ) : (
    recentOrders.map((order) => (
      <a
        key={order.id}
        href="/dashboard/orders"
        className="lobii-recent-order"
      >
        <div className="lobii-recent-order-details">
          <strong>{order.orderNumber}</strong>

          <span>
            Table{" "}
            {order.session?.table?.tableNumber ?? "—"}
            {" · "}
            {order.items.length} item lines
          </span>
        </div>

        <div className="lobii-recent-order-meta">
          <strong>
            {currencyFormatter.format(Number(order.total))}
          </strong>

          <span className="lobii-order-status">
            {order.status.replaceAll("_", " ")}
          </span>
        </div>
      </a>
    ))
  )}
</div>
</div>

        <div className="lobii-panel">
          <div className="lobii-panel-heading">
            <div>
              <h3>Order Stations</h3>
              <p>Kitchen and bar operations</p>
            </div>
          </div>

          <div className="lobii-station-list">
            <StationRow
              title="Kitchen"
              description="Food preparation orders"
              icon={<ChefHat size={20} />}
              href="/dashboard/kitchen"
            />

            <StationRow
              title="Bar"
              description="Drinks and beverage orders"
              icon={<Utensils size={20} />}
              href="/dashboard/kitchen"
            />
          </div>
        </div>
      </section>

      <section className="lobii-dashboard-grid">
        <div className="lobii-panel">
          <div className="lobii-panel-heading">
            <div>
              <h3>Today&apos;s Activity</h3>
              <p>Restaurant activity overview</p>
            </div>
          </div>

          <div className="lobii-empty-state compact">
            <div className="lobii-empty-icon">
              <Clock size={23} />
            </div>

            <p>
              {loading
                ? "Loading restaurant activity..."
                : "Detailed activity will be connected in the next step."}
            </p>
          </div>
        </div>

        <div className="lobii-panel">
          <div className="lobii-panel-heading">
            <div>
              <h3>Quick Actions</h3>
              <p>Common management tasks</p>
            </div>
          </div>

          <div className="lobii-quick-actions">
            <QuickAction
              label="Manage Menu"
              icon={<Utensils size={19} />}
              href="/dashboard/menu"
            />

            <QuickAction
              label="Manage Tables"
              icon={<QrCode size={19} />}
              href="/dashboard/tables"
            />

            <QuickAction
              label="View Orders"
              icon={<ClipboardList size={19} />}
              href="/dashboard/orders"
            />

            <QuickAction
              label="Inventory"
              icon={<Package size={19} />}
              href="/dashboard/inventory"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  description,
  icon,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <article className="lobii-summary-card">
      <div className="lobii-summary-top">
        <span className="lobii-summary-icon">{icon}</span>
        <span className="lobii-summary-label">{title}</span>
      </div>

      <h2>{value}</h2>
      <p>{description}</p>
    </article>
  );
}

function StationRow({
  title,
  description,
  icon,
  href,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  href: string;
}) {
  return (
    <a href={href} className="lobii-station-row">
      <span className="lobii-station-icon">{icon}</span>

      <span className="lobii-station-details">
        <strong>{title}</strong>
        <small>{description}</small>
      </span>

      <ArrowUpRight size={17} />
    </a>
  );
}

function QuickAction({
  label,
  icon,
  href,
}: {
  label: string;
  icon: React.ReactNode;
  href: string;
}) {
  return (
    <a href={href} className="lobii-quick-action">
      <span>{icon}</span>
      <strong>{label}</strong>
      <ArrowUpRight size={15} />
    </a>
  );
}
