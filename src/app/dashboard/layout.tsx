import DashboardSidebar from "./components/DashboardSidebar";
import "./dashboard.css";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="lobii-dashboard-layout">
      <DashboardSidebar />

      <main className="lobii-dashboard-main">
        {children}
      </main>
    </div>
  );
}