export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Invoice {
  _id: string;
  invoiceNumber: string;
  customer: string;
  vendor: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  totalAmount: number;
  status: "draft" | "sent" | "paid" | "overdue" | "cancelled";
  dueDate: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface InvoicesResponse {
  status: string;
  results: number;
  data: {
    invoices: Invoice[];
  };
}
