
import { apiRequest } from "@/lib/api";

export interface RecentOrder {
  id: string;
  orderNumber: string;
  status: string;
  createdAt: string;
  total: string | number;
  items: Array<{
    id: string;
    itemName: string;
    quantity: number;
  }>;
  session: {
    table: {
      tableNumber: string | number;
    } | null;
  } | null;
}

interface OrdersApiResponse {
  success: boolean;
  count: number;
  data: RecentOrder[];
}

export async function getRecentOrders(): Promise<RecentOrder[]> {
  const response = await apiRequest<OrdersApiResponse>("/orders", {
    method: "GET",
  });

  if (!response.success || !Array.isArray(response.data)) {
    throw new Error("Unable to load recent orders.");
  }

  return response.data.slice(0, 5);
}
