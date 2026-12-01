
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  ShoppingBag,
  Utensils,
  Grid2X2,
  Boxes,
  Users,
  UserCog,
  ChartNoAxesColumn,
  CreditCard,
  Settings,
  ChevronDown,
  Menu,
  X,
  QrCode,
  ChefHat,
  ClipboardList,
} from "lucide-react";
import "./dashboard-sidebar.css";

type NavItem = {
  label: string;
  href: string;
  icon: React.ElementType;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

const mainItems: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Orders",
    href: "/dashboard/orders",
    icon: ShoppingBag,
  },
];

const groups: NavGroup[] = [
  {
    label: "Restaurant Management",
    items: [
      {
        label: "Menu Management",
        href: "/dashboard/menu",
        icon: Utensils,
      },
      {
        label: "Tables & QR",
        href: "/dashboard/tables",
        icon: Grid2X2,
      },
    ],
  },
  {
    label: "Operations",
    items: [
      {
        label: "Kitchen & Bar",
        href: "/dashboard/kitchen",
        icon: ChefHat,
      },
      {
        label: "Inventory",
        href: "/dashboard/inventory",
        icon: Boxes,
      },
      {
        label: "Customers & Loyalty",
        href: "/dashboard/customers",
        icon: Users,
      },
      {
        label: "Staff Management",
        href: "/dashboard/staff",
        icon: UserCog,
      },
    ],
  },
  {
    label: "Business Insights",
    items: [
      {
        label: "Reports & Analytics",
        href: "/dashboard/analytics",
        icon: ChartNoAxesColumn,
      },
      {
        label: "Payments",
        href: "/dashboard/payments",
        icon: CreditCard,
      },
    ],
  },
];

type DashboardSidebarProps = {
  restaurantName?: string;
  userName?: string;
  userRole?: string;
  onLogout?: () => void;
};

export default function DashboardSidebar({
  restaurantName = "Restaurant Management",
  userName = "Restaurant Admin",
  userRole = "Manager",
  onLogout,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<string[]>([]);

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const toggleGroup = (label: string) => {
    setCollapsedGroups((current) =>
      current.includes(label)
        ? current.filter((item) => item !== label)
        : [...current, label]
    );
  };

  const renderItem = (item: NavItem) => {
    const Icon = item.icon;
    const active = isActive(item.href);

    return (
      <Link
        key={item.href}
        href={item.href}
        className={`lobii-sidebar-link ${
          active ? "is-active" : ""
        }`}
        onClick={() => setMobileOpen(false)}
        aria-current={active ? "page" : undefined}
      >
        <Icon className="lobii-sidebar-icon" size={20} />
        <span>{item.label}</span>
      </Link>
    );
  };

  return (
    <>
      <button
        type="button"
        className="lobii-sidebar-mobile-toggle"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation"
      >
        <Menu size={22} />
      </button>

      {mobileOpen && (
        <button
          type="button"
          className="lobii-sidebar-overlay"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <aside
        className={`lobii-sidebar ${
          mobileOpen ? "mobile-open" : ""
        }`}
      >
        <div className="lobii-sidebar-brand">
          <Link
            href="/dashboard"
            className="lobii-brand-link"
            onClick={() => setMobileOpen(false)}
          >
            <img
              src="/images/lobii-logo.png"
              alt="LOBII Restaurant Managment System"
              className="siderbar-logo"
            />

           
          </Link>

          <p className="lobii-brand-subtitle">
            {restaurantName}
          </p>

          <button
            type="button"
            className="lobii-sidebar-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="lobii-sidebar-navigation">
          <div className="lobii-sidebar-section">
            {mainItems.map(renderItem)}
          </div>

          {groups.map((group) => {
            const collapsed = collapsedGroups.includes(
              group.label
            );

            const groupActive = group.items.some((item) =>
              isActive(item.href)
            );

            return (
              <div
                className="lobii-sidebar-section"
                key={group.label}
              >
                <button
                  type="button"
                  className={`lobii-sidebar-group ${
                    groupActive ? "group-active" : ""
                  }`}
                  onClick={() => toggleGroup(group.label)}
                  aria-expanded={!collapsed}
                >
                  <span>{group.label}</span>

                  <ChevronDown
                    size={16}
                    className={`lobii-sidebar-chevron ${
                      collapsed ? "collapsed" : ""
                    }`}
                  />
                </button>

                {!collapsed && (
                  <div className="lobii-sidebar-group-items">
                    {group.items.map(renderItem)}
                  </div>
                )}
              </div>
            );
          })}

          <div className="lobii-sidebar-section">
            {renderItem({
              label: "Settings",
              href: "/dashboard/settings",
              icon: Settings,
            })}
          </div>
        </nav>

        <div className="lobii-sidebar-bottom">
          <div className="lobii-sidebar-profile">
            <div className="lobii-profile-avatar">
              {userName
                .split(" ")
                .map((part) => part.charAt(0))
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>

            <div className="lobii-profile-details">
              <span className="lobii-profile-name">
                {userName}
              </span>
              <span className="lobii-profile-role">
                {userRole}
              </span>
            </div>

            <ChevronDown size={17} />
          </div>

          {onLogout && (
            <button
              type="button"
              className="lobii-sidebar-logout"
              onClick={onLogout}
            >
              Logout
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
