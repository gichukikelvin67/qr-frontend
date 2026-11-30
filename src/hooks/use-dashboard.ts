
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  getDashboardTables,
  getDashboardOrders,
  getDashboardKitchenQueue,
  getDashboardBarQueue,
  getDashboardSalesTrends,
  type DashboardTable,
  type DashboardOrder,
  type DashboardOrderItem,
  type SalesTrend,
} from "@/services/dashboard.service";

interface DashboardData {
  tables: DashboardTable[];
  orders: DashboardOrder[];
  kitchenQueue: DashboardOrderItem[];
  barQueue: DashboardOrderItem[];
  salesTrends: SalesTrend[];
}

const initialData: DashboardData = {
  tables: [],
  orders: [],
  kitchenQueue: [],
  barQueue: [],
  salesTrends: [],
};

export function useDashboard() {
  const [data, setData] = useState<DashboardData>(initialData);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(
    async (initialLoad = false) => {
      if (initialLoad) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError(null);

      try {
        const [
          tables,
          orders,
          kitchenQueue,
          barQueue,
          salesData,
        ] = await Promise.all([
          getDashboardTables(),
          getDashboardOrders(),
          getDashboardKitchenQueue(),
          getDashboardBarQueue(),
          getDashboardSalesTrends(),
        ]);

        setData({
          tables,
          orders,
          kitchenQueue,
          barQueue,
          salesTrends: salesData.trends,
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load dashboard data."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadDashboard(true);

    const interval = window.setInterval(() => {
      void loadDashboard(false);
    }, 30_000);

    return () => {
      window.clearInterval(interval);
    };
  }, [loadDashboard]);

  const refresh = useCallback(() => {
    return loadDashboard(false);
  }, [loadDashboard]);

  return {
    ...data,
    loading,
    refreshing,
    error,
    refresh,
  };
}
