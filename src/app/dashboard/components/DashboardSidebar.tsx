
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import {
  LayoutDashboard,
  ShoppingCart,
  Receipt,
  Table2,
  ChefHat,
  Utensils,
  Package,
  Users,
  UserCog,
  ChartNoAxesCombined,
  Settings,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

type DashboardSidebarProps = {
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (value: boolean) => void;
};

const navigationGroups = [
  {
    title: "Overview",
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "Operations",
    items: [
      {
        label: "Point of Sale",
        href: "/dashboard/pos",
        icon: ShoppingCart,
      },
      {
        label: "Orders",
        href: "/dashboard/orders",
        icon: Receipt,
      },
      {
        label: "Tables",
        href: "/dashboard/tables",
        icon: Table2,
      },
      {
        label: "Kitchen & Bar",
        href: "/dashboard/kitchen",
        icon: ChefHat,
      },
    ],
  },
  {
    title: "Restaurant Management",
    items: [
      {
        label: "Menu Management",
        href: "/dashboard/menu",
        icon: Utensils,
      },
      {
        label: "Inventory",
        href: "/dashboard/inventory",
        icon: Package,
      },
      {
        label: "Customers",
        href: "/dashboard/customers",
        icon: Users,
      },
      {
        label: "Staff",
        href: "/dashboard/staff",
        icon: UserCog,
      },
    ],
  },
  {
    title: "Business Insights",
    items: [
      {
        label: "Analytics & Reports",
        href: "/dashboard/analytics",
        icon: ChartNoAxesCombined,
      },
    ],
  },
  {
    title: "System",
    items: [
      {
        label: "Settings",
        href: "/dashboard/settings",
        icon: Settings,
      },
    ],
  },
];

export default function DashboardSidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}: DashboardSidebarProps) {
  const pathname = usePathname();

  const [expandedGroups, setExpandedGroups] = useState<
    Record<string, boolean>
  >({
    Operations: true,
    "Restaurant Management": true,
    "Business Insights": true,
  });

  function toggleGroup(title: string) {
    setExpandedGroups((previous) => ({
      ...previous,
      [title]: !previous[title],
    }));
  }

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`dashboard-sidebar ${
          collapsed ? "sidebar-collapsed" : ""
        } ${mobileOpen ? "sidebar-mobile-open" : ""}`}
      >
        <div className="sidebar-brand">
          <Link href="/dashboard" className="sidebar-logo">
            <img src="/images/lobii-logo.png" alt="LOBII" />
          </Link>

          <button
            type="button"
            className="sidebar-close mobile-only"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-navigation">
          {navigationGroups.map((group) => {
            const isExpandable =
              group.title !== "Overview" &&
              group.title !== "System";

            const isExpanded = expandedGroups[group.title];

            return (
              <div className="sidebar-group" key={group.title}>
                {!collapsed && (
                  <button
                    type="button"
                    className={`sidebar-group-heading ${
                      isExpandable ? "expandable" : ""
                    }`}
                    onClick={() =>
                      isExpandable && toggleGroup(group.title)
                    }
                    aria-expanded={
                      isExpandable ? !!isExpanded : undefined
                    }
                  >
                    <span>{group.title}</span>

                    {isExpandable && (
                      <ChevronDown
                        size={15}
                        className={`group-chevron ${
                          isExpanded ? "group-chevron-open" : ""
                        }`}
                      />
                    )}
                  </button>
                )}

                {(!isExpandable || collapsed || isExpanded) && (
                  <div className="sidebar-group-items">
                    {group.items.map((item) => {
                      const Icon = item.icon;

                      const isActive =
                        pathname === item.href ||
                        (item.href !== "/dashboard" &&
                          pathname.startsWith(`${item.href}/`));

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={`sidebar-link ${
                            isActive ? "sidebar-link-active" : ""
                          }`}
                          title={collapsed ? item.label : undefined}
                          onClick={() => setMobileOpen(false)}
                        >
                          <Icon size={19} />

                          {!collapsed && (
                            <span>{item.label}</span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <button
          type="button"
          className="sidebar-collapse-button desktop-only"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={
            collapsed ? "Expand sidebar" : "Collapse sidebar"
          }
        >
          {collapsed ? (
            <ChevronRight size={19} />
          ) : (
            <ChevronLeft size={19} />
          )}

          {!collapsed && <span>Collapse sidebar</span>}
        </button>
      </aside>
    </>
  );
}
