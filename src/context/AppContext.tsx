/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useEffect, useState } from "react";
import {
  FurnitureItem,
  CartItem,
  Order,
  Review,
  RentalContract,
} from "../types";
import { useAuth } from "./AuthContext";
import * as api from "../services/api";

interface AppContextType {
  furniture: FurnitureItem[];
  setFurniture: React.Dispatch<React.SetStateAction<FurnitureItem[]>>;
  cart: CartItem[];
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  reviews: Review[];
  contracts: RentalContract[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  updateCartItem: (id: string, updates: Partial<CartItem>) => void;
  clearCart: () => void;
  createOrder: (contract: RentalContract) => Promise<string>;
  addReview: (review: Omit<Review, "id" | "createdAt">) => void;
  updateContract: (id: string, updates: Partial<RentalContract>) => void;
  updateOrder: (id: string, updates: Partial<Order>) => void;
  getFurnitureById: (id: string) => FurnitureItem | undefined;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();

  const [furniture, setFurniture] = useState<FurnitureItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [contracts, setContracts] = useState<RentalContract[]>([]);

  // Load furniture from backend
  useEffect(() => {
    async function loadFurniture() {
      try {
        const items = await api.getAvailableFurniture();
        setFurniture(items);
      } catch (error) {
        console.error("Failed to load furniture:", error);
        setFurniture([]);
      }
    }
    loadFurniture();
  }, []);

  useEffect(() => {
    if (!user?.email) return;

    async function loadUserData() {
      try {
        const [userOrders, userReviews, userContracts] = await Promise.all([
          api.getOrders(user?.email),
          api.getPendingReviews(user.email),
          api.getContractsByCustomer(user.email),
        ]);
        setOrders(userOrders);
        setReviews(userReviews);
        setContracts(userContracts);
      } catch (error) {
        console.error("Failed to load user data:", error);
        setOrders([]);
        setReviews([]);
        setContracts([]);
      }
    }
    loadUserData();
  }, [user?.email]);

  // Sync cart, orders, reviews, contracts with localStorage
  useEffect(() => {
    const storedCart = localStorage.getItem("cart");
    if (storedCart) setCart(JSON.parse(storedCart));
  }, []);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem("reviews", JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem("contracts", JSON.stringify(contracts));
  }, [contracts]);

  const addToCart = (item: CartItem) => {
    setCart((prev) => [...prev, item]);
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const updateCartItem = (id: string, updates: Partial<CartItem>) => {
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const clearCart = () => setCart([]);

  const createOrder = async (contract: RentalContract): Promise<string> => {
    if (!user?.email || !user.id) throw new Error("Not authenticated");

    try {
      // Validate contract data
      if (!contract || !contract.items || contract.items.length === 0) {
        throw new Error("Invalid contract data");
      }

      // Prepare the order payload in the correct format
      const payload = {
        order: {
          deliveryDate: contract.items[0].startDate,
          pickupDate: contract.items[0].endDate,
          totalAmount: contract.totalAmount,
          securityDeposit: contract.securityDeposit,
          status: "PENDING",
          paymentStatus: "PENDING",
        },
        items: contract.items.map((item) => ({
          furniture: { id: item.furniture.id },
          quantity: 1,
          startDate: item.startDate,
          endDate: item.endDate,
          totalPrice: item.totalPrice,
          securityDeposit: item.securityDeposit,
        })),
      };

      console.log("Sending order data:", payload); // Debug log

      const createdOrder = await api.createOrder(
        payload.order,
        payload.items,
        user.id
      );

      if (!createdOrder || !createdOrder.id) {
        throw new Error("Order creation failed - no order ID returned");
      }

      // Refresh orders after successful creation
      const updatedOrders = await api.getOrders(user.email);
      setOrders(updatedOrders);
      clearCart();
      return createdOrder.id;
    } catch (error) {
      console.error("Order creation failed:", error);
      throw error;
    }
  };

  const addReview = (review: Omit<Review, "id" | "createdAt">) => {
    const newReview: Review = {
      ...review,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    setReviews((prev) => [...prev, newReview]);
  };

  const updateContract = (id: string, updates: Partial<RentalContract>) => {
    setContracts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  };

  const updateOrder = (id: string, updates: Partial<Order>) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, ...updates } : o))
    );
  };

  const getFurnitureById = (id: string) => {
    console.log("Looking for ID:", id);
    const match = furniture.find((f) => {
      console.log("Checking furniture item:", f);
      console.log("Comparing:", f.id.toString(), "==", id);
      return f.id.toString() === id;
    });
    console.log("Matched:", match);
    return match;
  };

  return (
    <AppContext.Provider
      value={{
        furniture,
        setFurniture,
        cart,
        orders,
        setOrders,
        reviews,
        contracts,
        addToCart,
        removeFromCart,
        updateCartItem,
        clearCart,
        createOrder,
        addReview,
        updateContract,
        updateOrder,
        getFurnitureById,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
