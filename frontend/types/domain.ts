export type UserRole = "CASHIER" | "STORE_MANAGER" | "SUPPLIER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  storeId?: string;
  supplierId?: string;
  status: "ACTIVE" | "PENDING" | "INVITED" | "DISABLED";
  lastActiveAt: string;
}

export interface Product {
  discountPercent?: number;
  id: string;
  sku: string;
  barcode: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  taxRate: number;
  stock: number;
  reorderPoint: number;
  supplierId: string;
  imageUrl?: string;
  status: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
}

export interface CartItem {
  product: Product;
  quantity: number;
  discountPercent?: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  status:
    "DRAFT" | "SENT" | "ACKNOWLEDGED" | "DISPATCHED" | "RECEIVED" | "CANCELLED";
  itemsCount: number;
  totalAmount: number;
  expectedDate: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  invoiceNumber: string;
  cashierName: string;
  itemsCount: number;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  paymentMethod: "CARD" | "CASH" | "UPI" | "SPLIT";
  status: "PAID" | "PENDING" | "REFUNDED" | "FAILED";
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  severity: "INFO" | "WARNING" | "SUCCESS" | "ERROR";
  read: boolean;
  createdAt: string;
}
