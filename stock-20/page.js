
"use client";

import { useState } from "react";
import { useStock } from "../../context/StockContext";

export default function InventoryPage() {
  const { products, history, recordMovement } = useStock();

  const [selectedId, setSelectedId] = useState(products[0]?.id || "SKU-101");
  const [type, setType] = useState("SALE");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [feedback, setFeedback] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    const res = recordMovement({
      productId: selectedId,
      type,
      rawQuantity: quantity,
      note,
    });

    if (!res.ok) {
      setFeedback({ ok: false, text: res.error });
      return;
    }

    setFeedback({ ok: true, text: res.message });
    setQuantity("");
    setNote("");
  }

  return (
    <div>
      <h1 style={{ margin: "0 0 6px", fontSize: "26px" }}>Inventory</h1>
      <p style={{ margin: "0 0 24px", color: "#4b5563" }}>
        Record stock sales or restocks (valid quantity: 1 to 1000) and inspect history.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: "20px", alignItems: "start" }}>
        <form onSubmit={handleSubmit} style={boxStyle}>
          <h2 style={{ margin: "0 0 16px", fontSize: "18px" }}>Record Stock Movement</h2>

          <label style={fieldLabel}>
            Product
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              style={inputStyle}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.stock} in stock)
                </option>
              ))}
            </select>
          </label>

          <label style={fieldLabel}>
            Movement Type
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              style={inputStyle}
            >
              <option value="SALE">Sale (Decrease Stock)</option>
              <option value="RESTOCK">Restock (Increase Stock)</option>
            </select>
          </label>

          <label style={fieldLabel}>
            Quantity (1 - 1000)
            <input
              type="number"
              placeholder="Enter 1 to 1000"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              style={inputStyle}
            />
          </label>

          <label style={fieldLabel}>
            Note (Optional)
            <input
              type="text"
              placeholder="Order #, batch note..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              style={inputStyle}
            />
          </label>

          <button
            type="submit"
            style={{
              width: "100%",
              padding: "11px",
              borderRadius: "8px",
              border: "none",
              background: "#2563eb",
              color: "#fff",
              fontWeight: 600,
              cursor: "pointer",
              marginTop: "6px",
            }}
          >
            Submit Movement
          </button>

          {feedback && (
            <div
              role="alert"
              style={{
                marginTop: "14px",
                padding: "10px 12px",
                borderRadius: "8px",
                fontSize: "14px",
                background: feedback.ok ? "#ecfdf5" : "#fef2f2",
                color: feedback.ok ? "#065f46" : "#991b1b",
                border: "1px solid " + (feedback.ok ? "#a7f3d0" : "#fecaca"),
              }}
            >
              {feedback.text}
            </div>
          )}
        </form>

        <div style={{ display: "grid", gap: "20px" }}>
          <div style={boxStyle}>
            <h2 style={{ margin: "0 0 12px", fontSize: "18px" }}>Current Stock</h2>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb", color: "#6b7280" }}>
                  <th style={{ padding: "8px 4px" }}>Item</th>
                  <th style={{ padding: "8px 4px" }}>Stock</th>
                  <th style={{ padding: "8px 4px" }}>Min</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                    <td style={{ padding: "8px 4px" }}>{p.name}</td>
                    <td style={{ padding: "8px 4px", fontWeight: 600 }}>{p.stock}</td>
                    <td style={{ padding: "8px 4px", color: "#6b7280" }}>{p.minStock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={boxStyle}>
            <h2 style={{ margin: "0 0 12px", fontSize: "18px" }}>History Log</h2>
            <div style={{ maxHeight: "260px", overflowY: "auto" }}>
              {history.map((tx) => (
                <div
                  key={tx.id}
                  style={{
                    padding: "8px 0",
                    borderBottom: "1px solid #f3f4f6",
                    fontSize: "13px",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <div>
                    <strong>{tx.type}</strong> · {tx.productName} · <strong>{tx.quantity}</strong> ({tx.note})
                  </div>
                  <span style={{ color: "#6b7280" }}>{tx.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const boxStyle = {
  background: "#ffffff",
  borderRadius: "12px",
  padding: "18px",
  border: "1px solid #e5e7eb",
};

const fieldLabel = {
  display: "flex",
  flexDirection: "column",
  gap: "6px",
  fontSize: "14px",
  fontWeight: 500,
  marginBottom: "12px",
};

const inputStyle = {
  padding: "9px 12px",
  borderRadius: "8px",
  border: "1px solid #d1d5db",
  fontSize: "14px",
};
