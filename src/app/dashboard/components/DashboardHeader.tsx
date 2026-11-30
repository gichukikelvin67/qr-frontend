
"use client";

import {
  Menu,
  Search,
  Bell,
  ChevronDown,
} from "lucide-react";

type DashboardHeaderProps = {
  setMobileOpen: (value: boolean) => void;
};

export default function DashboardHeader({
  setMobileOpen,
}: DashboardHeaderProps) {
  return (
    <header className="dashboard-header">
      <div className="header-left">
        <button
          className="header-mobile-menu"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <div className="header-welcome">
          <h1>Good morning</h1>
          <p>Here&apos;s what&apos;s happening today.</p>
        </div>
      </div>

      <div className="header-actions">
        <button
          className="header-icon-button"
          aria-label="Search"
        >
          <Search size={19} />
        </button>

        <button
          className="header-icon-button notification-button"
          aria-label="Notifications"
        >
          <Bell size={19} />
          <span className="notification-dot" />
        </button>

        <button className="header-profile">
          <div className="profile-avatar">K</div>

          <div className="profile-details">
            <strong>Restaurant Admin</strong>
            <span>Owner</span>
          </div>

          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  );
}
