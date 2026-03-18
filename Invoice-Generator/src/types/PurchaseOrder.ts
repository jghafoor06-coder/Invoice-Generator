export interface PurchaseOrderItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface PurchaseOrder {
  _id: string;
  orderNumber: string;
  vendor: string;
  customer: string;
  items: PurchaseOrderItem[];
  subtotal: number;
  tax: number;
  totalAmount: number;
  status: "pending" | "approved" | "shipped" | "delivered" | "cancelled";
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseOrdersResponse {
  status: string;
  results: number;
  data: {
    purchaseOrders: PurchaseOrder[];
  };
}
