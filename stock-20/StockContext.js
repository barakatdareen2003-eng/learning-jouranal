"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "stock_studio_data_v1";

const DEFAULT_PRODUCTS = [
  { id: "SKU-101", name: "Wireless Mechanical Keyboard", category: "Peripherals", stock: 24, minStock: 10, price: 85 },
  { id: "SKU-102", name: "USB-C 4K Docking Station", category: "Accessories", stock: 6, minStock: 12, price: 140 },
  { id: "SKU-103", name: "Ergonomic Office Chair", category: "Furniture", stock: 15, minStock: 5, price: 290 },
  { id: "SKU-104", name: "27-inch IPS Monitor", category: "Displays", stock: 4, minStock: 8, price: 320 },
  { id: "SKU-105", name: "Noise-Canceling Headset", category: "Audio", stock: 30, minStock: 10, price: 110 },
];

const DEFAULT_HISTORY = [
  {
    id: "TX-1001",
    type: "RESTOCK",
    productId: "SKU-101",
    productName: "Wireless Mechanical Keyboard",
    quantity: 10,
    note: "Initial weekly batch",
    timestamp: "Today, 09:30 AM",
  },
  
  {
    id: "TX-1002",
    type: "SALE",
    productId: "SKU-102",
    productName: "USB-C 4K Docking Station",
    quantity: 6,
    note: "Client order #409",
    timestamp: "Today, 11:15 AM",
  },
];

const StockContext = createContext(null);

export function StockProvider({ children }) {
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [history, setHistory] = useState(DEFAULT_HISTORY);
  const [restockDraft, setRestockDraft] = useState({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.products)) setProducts(parsed.products);
        if (Array.isArray(parsed.history)) setHistory(parsed.history);
        if (parsed.restockDraft && typeof parsed.restockDraft === "object") {
          setRestockDraft(parsed.restockDraft);
        }
      }
    } catch (err) {
      console.error("Failed to load stock data:", err);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ products, history, restockDraft })
      );
    } catch (err) {
      console.error("Failed to save stock data:", err);
    }
  }, [products, history, restockDraft, hydrated]);

  function validateQuantity(rawQty) {
    const num = Number(rawQty);
    if (!Number.isInteger(num) || num < 1 || num > 1000) {
      return { valid: false, error: "Quantity must be a whole number between 1 and 1000." };
    }
    return { valid: true, value: num };
  }

  function recordMovement({ productId, type, rawQuantity, note = "" }) {
    const check = validateQuantity(rawQuantity);
    if (!check.valid) {
      return { ok: false, error: check.error };
    }

    const qty = check.value;
    const target = products.find((p) => p.id === productId);
    if (!target) {
      return { ok: false, error: "Selected product was not found." };
    }

    if (type === "SALE" && target.stock < qty) {
      return {
        ok: false,
        error: "Insufficient stock for " + target.name + ". Available: " + target.stock + ".",
      };
    }

    const nextStock = type === "SALE" ? target.stock - qty : target.stock + qty;

    setProducts((prev) =>
      prev.map((item) => (item.id === productId ? { ...item, stock: nextStock } : item))
    );

    const entry = {
      id: "TX-" + Date.now().toString().slice(-5),
      type,
      productId: target.id,
      productName: target.name,
      quantity: qty,
      note: note.trim() || (type === "SALE" ? "Stock sale" : "Stock restock"),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setHistory((prev) => [entry, ...prev]);
    return { ok: true, message: (type === "SALE" ? "Sale" : "Restock") + " recorded (" + qty + " units)." };
  }

  function setDraftQuantity(productId, rawQty) {
    if (rawQty === "" || rawQty === null || rawQty === undefined) {
      setRestockDraft((prev) => {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      });
      return { ok: true };
    }

    const check = validateQuantity(rawQty);
    if (!check.valid) {
      return { ok: false, error: check.error };
    }

    setRestockDraft((prev) => ({
      ...prev,
      [productId]: check.value,
    }));
    return { ok: true };
  }

  function applyRestockDraft() {
    const entries = Object.entries(restockDraft).filter(([, qty]) => Number(qty) > 0);
    if (entries.length === 0) {
      return { ok: false, error: "Restock draft is empty. Add valid quantities (1-1000) first." };
    }

    for (const [productId, qty] of entries) {
      const check = validateQuantity(qty);
      if (!check.valid) {
        return { ok: false, error: check.error };
      }
    }

    const newLogs = [];
    setProducts((prev) =>
      prev.map((item) => {
        const addQty = Number(restockDraft[item.id] || 0);
        if (addQty > 0) {
          newLogs.push({
            id: "TX-" + Date.now().toString().slice(-5) + "-" + item.id,
            type: "RESTOCK",
            productId: item.id,
            productName: item.name,
            quantity: addQty,
            note: "Applied from Restock Draft",
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          });
          return { ...item, stock: item.stock + addQty };
        }
        return item;
      })
    );

    if (newLogs.length > 0) {
      setHistory((prev) => [...newLogs, ...prev]);
    }
    setRestockDraft({});
    return { ok: true, message: "Restock draft applied and inventory updated." };
  }

  function resetShopData() {
    setProducts(DEFAULT_PRODUCTS);
    setHistory(DEFAULT_HISTORY);
    setRestockDraft({});
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.error("Failed to clear storage:", err);
    }
    return { ok: true, message: "Shop data reset to default values." };
  }

  return (
    <StockContext.Provider
      value={{
        products,
        history,
        restockDraft,
        hydrated,
        validateQuantity,
        recordMovement,
        setDraftQuantity,
        applyRestockDraft,
        resetShopData,
      }}
    >
      {children}
    </StockContext.Provider>
  );
}

export function useStock() {
  const ctx = useContext(StockContext);
  if (!ctx) {
    throw new Error("useStock must be used inside StockProvider");
  }
  return ctx;
}
