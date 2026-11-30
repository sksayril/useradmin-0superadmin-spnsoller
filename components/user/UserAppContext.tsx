"use client";

import React, { createContext, useContext, useState } from "react";
import {
  DEMO_USER_PROFILE,
  INITIAL_USER_ORDERS,
  INITIAL_WALLET_TXNS,
  SOLAR_PRODUCTS,
  type SolarProduct,
  type UserOrder,
  type WalletTransaction,
} from "@/lib/user-dummy-data";

export interface CartEntry {
  product: SolarProduct;
  quantity: number;
}

export interface UserSessionProfile {
  name: string;
  email: string;
  phone: string;
  initials: string;
}

interface UserAppContextValue {
  user: UserSessionProfile;
  walletBalance: number;
  cart: CartEntry[];
  cartCount: number;
  wishlist: string[];
  orders: UserOrder[];
  transactions: WalletTransaction[];
  toastMessage: string | null;
  setUserProfile: (name: string, emailOrPhone: string) => void;
  addMoney: (amount: number) => void;
  addToCart: (product: SolarProduct) => void;
  updateCartQty: (productId: string, delta: number) => void;
  toggleWishlist: (productId: string) => void;
  checkoutCart: () => boolean;
  clearToast: () => void;
}

const UserAppContext = createContext<UserAppContextValue | null>(null);

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function UserAppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSessionProfile>({
    name: DEMO_USER_PROFILE.name,
    email: DEMO_USER_PROFILE.email,
    phone: DEMO_USER_PROFILE.phone,
    initials: DEMO_USER_PROFILE.initials,
  });
  const [walletBalance, setWalletBalance] = useState<number>(
    DEMO_USER_PROFILE.initialWalletBalance
  );
  const [cart, setCart] = useState<CartEntry[]>([
    { product: SOLAR_PRODUCTS[0], quantity: 2 },
    { product: SOLAR_PRODUCTS[5], quantity: 1 },
  ]);
  const [wishlist, setWishlist] = useState<string[]>([SOLAR_PRODUCTS[0].id]);
  const [orders, setOrders] = useState<UserOrder[]>(INITIAL_USER_ORDERS);
  const [transactions, setTransactions] = useState<WalletTransaction[]>(
    INITIAL_WALLET_TXNS
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const setUserProfile = (name: string, emailOrPhone: string) => {
    const cleanName = name.trim() || DEMO_USER_PROFILE.name;
    const isEmail = emailOrPhone.includes("@");
    setUser({
      name: cleanName,
      email: isEmail ? emailOrPhone.trim() : DEMO_USER_PROFILE.email,
      phone: isEmail ? DEMO_USER_PROFILE.phone : emailOrPhone.trim(),
      initials: makeInitials(cleanName),
    });
  };

  const addMoney = (amount: number) => {
    if (amount <= 0) return;
    setWalletBalance((prev) => prev + amount);
    setTransactions((prev) => [
      {
        id: `txn-${Date.now()}`,
        title: "Added via UPI",
        date: "Today",
        amount,
        type: "credit",
      },
      ...prev,
    ]);
    showToast(`₹${amount.toLocaleString("en-IN")} added to your wallet`);
  };

  const addToCart = (product: SolarProduct) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    showToast(`${product.name} added to cart`);
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const checkoutCart = () => {
    if (cart.length === 0) return false;
    const total = cart.reduce(
      (sum, entry) => sum + entry.product.price * entry.quantity,
      0
    );
    const itemsSummary = cart
      .map((entry) => `${entry.product.name} × ${entry.quantity}`)
      .join(", ");

    const newOrder: UserOrder = {
      id: `ORD-${Math.floor(9100 + Math.random() * 899)}`,
      date: "Today",
      itemsSummary,
      total,
      status: "Confirmed",
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    showToast(`Order ${newOrder.id} placed successfully!`);
    return true;
  };

  const cartCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  return (
    <UserAppContext.Provider
      value={{
        user,
        walletBalance,
        cart,
        cartCount,
        wishlist,
        orders,
        transactions,
        toastMessage,
        setUserProfile,
        addMoney,
        addToCart,
        updateCartQty,
        toggleWishlist,
        checkoutCart,
        clearToast: () => setToastMessage(null),
      }}
    >
      {children}
    </UserAppContext.Provider>
  );
}

export function useUserApp() {
  const ctx = useContext(UserAppContext);
  if (!ctx) {
    throw new Error("useUserApp must be used inside UserAppProvider");
  }
  return ctx;
}
