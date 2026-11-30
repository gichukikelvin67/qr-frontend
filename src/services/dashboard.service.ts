
import { apiRequest } from "@/lib/api";

export interface DashboardTable {
  id: string;
  tableNumber: string;
  capacity: number;
  status: "AVAILABLE" | "OCCUPIED" | "RESERVED" | "OUT_OF_SERVICE";
  sessions: Array<{
    id: string;
    status: "OPEN";
    startedAt: string;
  }>;
}

export interface DashboardOrderItem {
  id: string;
  itemName: string;
  quantity: number;
  notes: string | null;
  station: "KITCHEN" | "BAR";
  preparationStatus: "PENDING" | "PREPARING" | "READY";
  createdAt: string;
  order: {
    id: string;
    orderNumber: string;
    source: string;
    status: string;
    createdAt: string;
    session: {
      table: {
        tableNumber: string;
      } | null;
    } | null;
  };
}

export interface DashboardOrder {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  items: Array<{
    id: string;
    itemName: string;
    quantity: number;
  }>;
  session: {
    id: string;
    table: {
      id: string;
      tableNumber: string;
    } | null;
  } | null;
}

interface ListResponse<T> {
  success: boolean;
  count: number;
  data: T[];
}

interface DataResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface SalesTrend {
  date: string;
  grossPayments: number;
  refunds: number;
  netRevenue: number;
  orders: number;
}

interface SalesTrendsData {
  period: {
    from: string;
    to: string;
    timeZone: string;
  };
  trends: SalesTrend[];
}

export async function getDashboardTables() {
  const response = await apiRequest<ListResponse<DashboardTable>>(
    "/tables",
    { method: "GET" }
  );

  if (!response.success || !Array.isArray(response.data)) {
    throw new Error("Unable to load restaurant tables.");
  }

  return response.data;
}

export async function getDashboardOrders() {
  const response = await apiRequest<ListResponse<DashboardOrder>>(
    "/orders",
    { method: "GET" }
  );

  if (!response.success || !Array.isArray(response.data)) {
    throw new Error("Unable to load recent orders.");
  }

  return response.data;
}

export async function getDashboardKitchenQueue() {
  const response = await apiRequest<DataResponse<DashboardOrderItem[]>>(
    "/kitchen/queue",
    { method: "GET" }
  );

  if (!response.success || !Array.isArray(response.data)) {
    throw new Error("Unable to load kitchen queue.");
  }

  return response.data;
}

export async function getDashboardBarQueue() {
  const response = await apiRequest<DataResponse<DashboardOrderItem[]>>(
    "/bar/queue",
    { method: "GET" }
  );

  if (!response.success || !Array.isArray(response.data)) {
    throw new Error("Unable to load bar queue.");
  }

  return response.data;
}

export async function getDashboardSalesTrends(filters?: {
  from?: string;
  to?: string;
}) {
  const params = new URLSearchParams();

  if (filters?.from) params.set("from", filters.from);
  if (filters?.to) params.set("to", filters.to);

  const query = params.toString();

  const response = await apiRequest<DataResponse<SalesTrendsData>>(
    `/analytics/trends${query ? `?${query}` : ""}`,
    { method: "GET" }
  );

  if (!response.success || !response.data?.trends) {
    throw new Error("Unable to load sales trends.");
  }

  return response.data;
}
