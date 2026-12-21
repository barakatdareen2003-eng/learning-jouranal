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

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function StockProvider({ children }) {
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [history, setHistory] = useState(DEFAULT_HISTORY);
  const [restockDraft, setRestockDraft] = useState({});
  const [hydrated, setHydrated] = useState(false);
  const [storageWarning, setStorageWarning] = useState(null);
  const [forceSaveFail, setForceSaveFail] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed || !Array.isArray(parsed.products) || !Array.isArray(parsed.history)) {
          throw new Error("Invalid saved data shape.");
        }
        setProducts(parsed.products);
        setHistory(parsed.history);
        if (parsed.restockDraft && typeof parsed.restockDraft === "object") {
          setRestockDraft(parsed.restockDraft);
        }
        setStorageWarning(null);
      }
    } catch (err) {
      console.error("Failed to read stock data:", err);
      // لا نكتب فوق البيانات التالفة في localStorage تلقائياً
      setStorageWarning(
        "Saved data could not be read and was not overwritten. Showing in-memory defaults until you retry or reset."
      );
    } finally {
      setHydrated(true);
    }
  }, []);

  function persistSnapshot(nextProducts, nextHistory, nextDraft) {
    if (forceSaveFail) {
      const msg = "Save failed (simulated/storage error). Stock and history were not changed.";
      setStorageWarning(msg);
      return { ok: false, error: msg };
    }
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          products: nextProducts,
          history: nextHistory,
          restockDraft: nextDraft,
        })
      );
      setStorageWarning(null);
      return { ok: true };
    } catch (err) {
      console.error("Failed to save stock data:", err);
      const msg = "Save failed: storage is full or blocked. Stock and history remain unchanged.";
      setStorageWarning(msg);
      return { ok: false, error: msg };
    }
  }

  function validateQuantity(rawQty) {
    const num = Number(rawQty);
    if (!Number.isInteger(num) || num < 1 || num > 1000) {
      return { valid: false, error: "Quantity must be a whole number between 1 and 1000." };
    }
    return { valid: true, value: num };
  }

  function recordMovement({ productId, type, rawQuantity, note = "" }) {
    const check = validateQuantity(rawQuantity);
    if (!check.valid) return { ok: false, error: check.error };

    const qty = check.value;
    const target = products.find((p) => p.id === productId);
    if (!target) return { ok: false, error: "Selected product was not found." };

    if ((type === "SALE" || type === "RETURN_OUT") && target.stock < qty) {
      return {
        ok: false,
        error: `Insufficient stock for ${target.name}. Available: ${target.stock}.`,
      };
    }

    const isDecrease = type === "SALE";
    const nextStock = isDecrease ? target.stock - qty : target.stock + qty;

    const nextProducts = products.map((item) =>
      item.id === productId ? { ...item, stock: nextStock } : item
    );

    const defaultNote =
      type === "SALE" ? "Stock sale" : type === "RETURN" ? "Customer return" : "Stock restock";

    const entry = {
      id: "TX-" + Date.now().toString().slice(-5),
      type,
      productId: target.id,
      productName: target.name,
      quantity: qty,
      note: note.trim() || defaultNote,
      timestamp: formatTime(),
    };

    const nextHistory = [entry, ...history];
    const saved = persistSnapshot(nextProducts, nextHistory, restockDraft);
    if (!saved.ok) {
      return { ok: false, error: saved.error };
    }

    setProducts(nextProducts);
    setHistory(nextHistory);

    const label = type === "SALE" ? "Sale" : type === "RETURN" ? "Return" : "Restock";
    return { ok: true, message: `${label} recorded (${qty} units).` };
  }

  function setDraftQuantity(productId, rawQty) {
    let nextDraft;
    if (rawQty === "" || rawQty === null || rawQty === undefined) {
      nextDraft = { ...restockDraft };
      delete nextDraft[productId];
    } else {
      const check = validateQuantity(rawQty);
      if (!check.valid) return { ok: false, error: check.error };
      nextDraft = { ...restockDraft, [productId]: check.value };
    }

    // حفظ المسودة فقط دون لمس المخزون أو السجل
    const saved = persistSnapshot(products, history, nextDraft);
    if (!saved.ok) return { ok: false, error: saved.error };

    setRestockDraft(nextDraft);
    return { ok: true };
  }

  function applyRestockDraft() {
    const entries = Object.entries(restockDraft).filter(([, qty]) => Number(qty) > 0);
    if (entries.length === 0) {
      return { ok: false, error: "Restock draft is empty. Add valid quantities (1-1000) first." };
    }

    for (const [, qty] of entries) {
      const check = validateQuantity(qty);
      if (!check.valid) return { ok: false, error: check.error };
    }

    const newLogs = [];
    const nextProducts = products.map((item) => {
      const addQty = Number(restockDraft[item.id] || 0);
      if (addQty > 0) {
        newLogs.push({
          id: `TX-${Date.now().toString().slice(-5)}-${item.id}`,
          type: "RESTOCK",
          productId: item.id,
          productName: item.name,
          quantity: addQty,
          note: "Applied from Restock Draft",
          timestamp: formatTime(),
        });
        return { ...item, stock: item.stock + addQty };
      }
      return item;
    });

    const nextHistory = [...newLogs, ...history];
    const saved = persistSnapshot(nextProducts, nextHistory, {});
    if (!saved.ok) {
      return { ok: false, error: saved.error };
    }

    setProducts(nextProducts);
    setHistory(nextHistory);
    setRestockDraft({});
    return { ok: true, message: "Restock draft applied and inventory updated." };
  }

  function retrySave() {
    return persistSnapshot(products, history, restockDraft);
  }

  function resetShopData() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.error("Failed to clear storage:", err);
      return { ok: false, error: "Could not clear saved shop data." };
    }
    setProducts(DEFAULT_PRODUCTS);
    setHistory(DEFAULT_HISTORY);
    setRestockDraft({});
    setStorageWarning(null);
    return { ok: true, message: "Shop data reset to default values." };
  }

  return (
    <StockContext.Provider
      value={{
        products,
        history,
        restockDraft,
        hydrated,
        storageWarning,
        forceSaveFail,
        setForceSaveFail,
        validateQuantity,
        recordMovement,
        setDraftQuantity,
        applyRestockDraft,
        retrySave,
        resetShopData,
      }}
    >
      {children}
    </StockContext.Provider>
  );
}

export function useStock() {
  const ctx = useContext(StockContext);
  if (!ctx) throw new Error("useStock must be used inside StockProvider");
  return ctx;
}
