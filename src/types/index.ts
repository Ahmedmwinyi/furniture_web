export interface User {
  id: string;
  email: string;
  name: string;
  role: 'CUSTOMER' | 'ADMIN';
  password: string,
  verified: boolean;
  phone?: string;
  address?: string;
  idNumber?: string;
}

export interface FurnitureItem {
  id: string;
  name: string;
  category: string;
  style: string;
  price: number;
  images: string[];
  description: string;
  available: boolean;
  rating: number;
  reviews: number;
  dimensions: string;
  material: string;
  color: string;
}

export interface CartItem {
  id: string;
  furniture: FurnitureItem;
  duration: number; // in weeks
  startDate: string;
  endDate: string;
  totalPrice: number;
  securityDeposit: number;
}

export interface OrderItem {
  furniture: FurnitureItem;
  duration: number;
  startDate: string;
  endDate: string;
  totalPrice: number;
  securityDeposit: number;
}

export interface RentalContract {
  id: string;
  customerId: string;
  items: CartItem[];
  totalAmount: number;
  securityDeposit: number;
  terms: string;
  status: 'PENDING' | 'SIGNED' | 'CANCELLED';
  uploadedFile?: string;
  createdAt: string;
}

export interface Order {
  id: string;
  customerId: string;
  items: CartItem[];
  contract: RentalContract;
  totalAmount: number;
  status: 'PENDING' | 'DELIVERED' | 'RETURNED' | 'CANCELLED';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  deliveryDate: string;
  pickupDate?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  customerId: string;
  customerName: string;
  furnitureId: string;
  rating: number;
  comment: string;
  createdAt: string;
  approved: boolean;
}

export interface OrderItemRequest {
  furnitureId: number;
  duration: number;
  startDate: string;
  endDate: string;
  quantity: number;
}