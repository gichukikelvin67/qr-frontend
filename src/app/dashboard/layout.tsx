
"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

import DashboardSidebar from "./components/DashboardSidebar";
import "./dashboard.css";

import {
  getSessionStatus,
  subscribeToSession,
  restoreSession,
} from "@/lib/auth-session";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const sessionStatus = useSyncExternalStore(
    subscribeToSession,
    getSessionStatus,
    () => "loading"
  );

  useEffect(() => {
    restoreSession();
  }, []);

  useEffect(() => {
    if (sessionStatus === "unauthenticated") {
      router.replace("/login");
    }
  }, [sessionStatus, router]);

  if (sessionStatus !== "authenticated") {
    return (
      <div className="lobii-session-loading">
        <p>Restoring your LOBII session...</p>
      </div>
    );
  }

  return (
    <div className="lobii-dashboard-layout">
      <DashboardSidebar />

      <main className="lobii-dashboard-main">
        {children}
      </main>
    </div>
  );
}
