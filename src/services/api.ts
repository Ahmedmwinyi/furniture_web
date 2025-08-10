/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from 'axios';
import {
  User,
  FurnitureItem,
  RentalContract,
  Order,
  Review,
  OrderItemRequest,
} from '../types';

const API_BASE = 'http://localhost:8080/api';


const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- AUTH ---

export async function login(email: string): Promise<User> {
  const res = await apiClient.post<User>(`/auth/login`, null, {
    params: { email },
  });
  return res.data;
}

export async function register(user: Partial<User>): Promise<User> {
  const res = await apiClient.post<User>(`/users`, user);
  return res.data;
}

export async function checkEmail(email: string): Promise<boolean> {
  const res = await apiClient.get<boolean>(`/auth/check-email`, {
    params: { email },
  });
  return res.data;
}

// --- FURNITURE ---
  
export async function getAvailableFurniture(): Promise<FurnitureItem[]> {
  const res = await apiClient.get<FurnitureItem[]>(`/furniture/available`);
  return res.data;
}

export async function getFurniture(): Promise<FurnitureItem[]> {
  const res = await apiClient.get<FurnitureItem[]>(`/furniture`);
  return res.data;
}

export async function searchFurniture(params: {
  q?: string;
  category?: string;
  style?: string;
  minPrice?: number;
  maxPrice?: number;
}): Promise<FurnitureItem[]> {
  const res = await apiClient.get<FurnitureItem[]>(`/furniture/search`, { params });
  return res.data;
}

export async function getFurnitureById(id: string): Promise<FurnitureItem> {
  const res = await apiClient.get<FurnitureItem>(`/furniture/${id}`);
  return res.data;
}

export async function addFurniture(item: Partial<FurnitureItem>, email: string): Promise<FurnitureItem> {
  const res = await apiClient.post<FurnitureItem>(`/furniture`, item, {
    params: { email },
  });
  return res.data;
}

export async function updateFurniture(id: string, item: Partial<FurnitureItem>): Promise<FurnitureItem> {
  const res = await apiClient.put<FurnitureItem>(`/furniture/${id}`, item);
  return res.data;
}

export async function deleteFurniture(id: string, email: string): Promise<void> {
  await apiClient.delete(`/furniture/${id}`, { params: { email } });
}

// --- RENTAL CONTRACTS ---

export async function createContract(contract: Partial<RentalContract>, email: string): Promise<RentalContract> {
  const res = await apiClient.post<RentalContract>(`/contracts`, contract, {
    params: { email },
  });
  return res.data;
}

export async function getAllContracts(): Promise<RentalContract[]> {
  const res = await apiClient.get<RentalContract[]>(`/contracts`);
  return res.data;
}

export async function getContractsByCustomer(): Promise<RentalContract[]> {
  const res = await apiClient.get<RentalContract[]>(`/contracts/customer/3`
  );
  return res.data;
}

export async function getContractsByStatus(status: string): Promise<RentalContract[]> {
  const res = await apiClient.get<RentalContract[]>(`/contracts/status`, {
    params: { status },
  });
  return res.data;
}

export async function getContractById(id: string): Promise<RentalContract> {
  const res = await apiClient.get<RentalContract>(`/contracts/${id}`);
  return res.data;
}

export async function updateContract(id: string, contract: Partial<RentalContract>, email: string): Promise<RentalContract> {
  const res = await apiClient.put<RentalContract>(`/contracts/${id}`, contract, {
    params: { email },
  });
  return res.data;
}

export async function deleteContract(id: string, email: string): Promise<string> {
  const res = await apiClient.delete<string>(`/contracts/${id}`, { params: { email } });
  return res.data;
}

// --- ORDERS ---

export async function getOrders(email: string): Promise<Order[]> {
  const res = await apiClient.get<Order[]>(`/orders`, { params: { email } });
  return res.data;
}

export async function getOrderById(id: string, email: string): Promise<Order> {
  const res = await apiClient.get<Order>(`/orders/${id}`, { params: { email } });
  return res.data;
}

export interface CreateOrderRequest {
  order: Partial<Order>;
  items: any[]; // Adjust this type based on your actual item type
}

export async function createOrder(
  order: Partial<Order>,
  items: OrderItemRequest[],
  customerId: string
): Promise<Order> {
  const payload = {
    order,
    items
  };
  const res = await apiClient.post<Order>(`/orders`, payload, {
    params: { customerId }
  });
  return res.data;
}

export async function updateOrderStatus(id: string, status: string, email: string): Promise<Order> {
  const res = await apiClient.put<Order>(`/orders/${id}/status`, null, {
    params: { status, email },
  });
  return res.data;
}

export async function markOrderPaid(id: string, email: string): Promise<Order> {
  const res = await apiClient.put<Order>(`/orders/${id}/paid`, null, { params: { email } });
  return res.data;
}

// --- REVIEWS ---

export async function submitReview(review: Partial<Review>, email: string): Promise<Review> {
  const res = await apiClient.post<Review>(`/reviews`, review, { params: { email } });
  return res.data;
}

export async function approveReview(id: string, approved: boolean, email: string): Promise<Review> {
  const res = await apiClient.patch<Review>(`/reviews/${id}/approve`, );
  return res.data;
}

export async function getReviewsForFurniture(furnitureId: string): Promise<Review[]> {
  const res = await apiClient.get<Review[]>(`/reviews/furniture/${furnitureId}`);
  return res.data;
}

export async function getPendingReviews(): Promise<Review[]> {
  const res = await apiClient.get<Review[]>(`/reviews`);
  return res.data;
}

// --- USERS ---

export async function getUser(id: string, email: string): Promise<User> {
  const res = await apiClient.get<User>(`/users/${id}`, { params: { email } });
  return res.data;
}

export async function getUsersByRole(role: 'CUSTOMER' | 'ADMIN', email: string): Promise<User[]> {
  const res = await apiClient.get<User[]>(`/users/by-role/${role}`);
  return res.data;
}

export async function updateUser(id: string, updated: Partial<User>, email: string): Promise<User> {
  const res = await apiClient.put<User>(`/users/${id}`, updated, { params: { email } });
  return res.data;
}

export async function deleteUser(id: string, email: string): Promise<void> {
  await apiClient.delete(`/users/${id}`, { params: { email } });
}


