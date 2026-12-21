"use client";

import { useMemo, useState } from "react";
import { useStock } from "../../context/StockContext";

export default function InventoryPage() {
  const {
    products,
    history,
    recordMovement,
    storageWarning,
    forceSaveFail,
    setForceSaveFail,
    retrySave,
  } = useStock();

  const [selectedId, setSelectedId] = useState(products[0]?.id || "SKU-101");
  const [type, setType] = useState("SALE");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [feedback, setFeedback] = useState(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [historyTypeFilter, setHistoryTypeFilter] = useState("ALL");

  const categories = useMemo(
    () => ["ALL", ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      const matchesCategory = categoryFilter === "ALL" || p.category === categoryFilter;
      const isOut = p.stock === 0;
      const isLow = p.stock > 0 && p.stock < p.minStock;
      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "OUT" && isOut) ||
        (statusFilter === "LOW" && isLow) ||
        (statusFilter === "OK" && !isOut && !isLow);
      return matchesQuery && matchesCategory && matchesStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);

  const filteredHistory = useMemo(() => {
    if (historyTypeFilter === "ALL") return history;
    return history.filter((tx) => tx.type === historyTypeFilter);
  }, [history, historyTypeFilter]);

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

  function handleRetry() {
    const res = retrySave();
    setFeedback(res.ok ? { ok: true, text: "Saved pending state on retry." } : { ok: false, text: res.error });
  }

  return (
    <div style={{ maxWidth: "100%", overflowX: "clip" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          marginBottom: "18px",
        }}
      >
        <div>
          <h1 style={{ margin: "0 0 4px", fontSize: "24px" }}>Inventory</h1>
          <p style={{ margin: 0, color: "#4b5563", fontSize: "14px" }}>
            Record sales, restocks, or returns (1–1000), filter items, and inspect history.
          </p>
        </div>

        <label
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "13px",
            background: "#fff",
            border: "1px solid #d1d5db",
            padding: "8px 12px",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={forceSaveFail}
            onChange={(e) => setForceSaveFail(e.target.checked)}
          />
          Simulate Save Failure
        </label>
      </div>

      {storageWarning && (
        <div
          role="alert"
          style={{
            marginBottom: "16px",
            padding: "12px 14px",
            borderRadius: "8px",
            background: "#fef2f2",
            color: "#991b1b",
            border: "1px solid #fecaca",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "10px",
            fontSize: "14px",
          }}
        >
          <span>{storageWarning}</span>
          <button
            type="button"
            onClick={handleRetry}
            style={{
              padding: "6px 12px",
              borderRadius: "6px",
              border: "1px solid #991b1b",
              background: "#fff",
              color: "#991b1b",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Retry Save
          </button>
        </div>
      )}

      <div className="inventory-grid">
        <form onSubmit={handleSubmit} style={boxStyle}>
          <h2 style={{ margin: "0 0 14px", fontSize: "18px" }}>Record Stock Movement</h2>

          <label style={fieldLabel}>
            Product
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              style={inputStyle}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} · {p.name} ({p.stock} in stock)
                </option>
              ))}
            </select>
          </label>

          <label style={fieldLabel}>
            Movement Type
            <select value={type} onChange={(e) => setType(e.target.value)} style={inputStyle}>
              <option value="SALE">Sale (Decrease Stock)</option>
              <option value="RESTOCK">Restock (Increase Stock)</option>
              <option value="RETURN">Return (Increase Stock)</option>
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
              placeholder="Order #, return reason, batch note..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              style={inputStyle}
            />
          </label>

          <button type="submit" style={primaryBtn}>
            Submit Movement
          </button>

          {feedback && (
            <div
              role="alert"
              style={{
                marginTop: "12px",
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

        <div style={{ display: "grid", gap: "18px", minWidth: 0 }}>
          <div style={boxStyle}>
            <h2 style={{ margin: "0 0 12px", fontSize: "18px" }}>Current Stock</h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                gap: "10px",
                marginBottom: "14px",
              }}
            >
              <input
                type="search"
                placeholder="Search name or SKU..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={inputStyle}
              />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                style={inputStyle}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "ALL" ? "All Categories" : cat}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={inputStyle}
              >
                <option value="ALL">All Statuses</option>
                <option value="OK">Healthy</option>
                <option value="LOW">Low Stock</option>
                <option value="OUT">Out of Stock</option>
              </select>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px", minWidth: "420px" }}>
                <thead>
                  <tr style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb", color: "#6b7280" }}>
                    <th style={{ padding: "8px 6px" }}>SKU</th>
                    <th style={{ padding: "8px 6px" }}>Item</th>
                    <th style={{ padding: "8px 6px" }}>Stock</th>
                    <th style={{ padding: "8px 6px" }}>Min</th>
                    <th style={{ padding: "8px 6px" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => (
                    <tr key={p.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                      <td style={{ padding: "8px 6px", color: "#6b7280" }}>{p.id}</td>
                      <td style={{ padding: "8px 6px" }}>{p.name}</td>
                      <td style={{ padding: "8px 6px", fontWeight: 600 }}>{p.stock}</td>
                      <td style={{ padding: "8px 6px", color: "#6b7280" }}>{p.minStock}</td>
                      <td style={{ padding: "8px 6px" }}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(p.id);
                            setType("RETURN");
                          }}
                          style={smallBtn}
                        >
                          Select Return
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ padding: "14px 6px", color: "#6b7280", textAlign: "center" }}>
                        No items match the current search or filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div style={boxStyle}>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "10px",
                marginBottom: "12px",
              }}
            >
              <h2 style={{ margin: 0, fontSize: "18px" }}>History Log</h2>
              <select
                value={historyTypeFilter}
                onChange={(e) => setHistoryTypeFilter(e.target.value)}
                style={{ ...inputStyle, width: "auto" }}
              >
                <option value="ALL">All Movements</option>
                <option value="SALE">SALE</option>
                <option value="RESTOCK">RESTOCK</option>
                <option value="RETURN">RETURN</option>
              </select>
            </div>

            <div style={{ maxHeight: "260px", overflowY: "auto" }}>
              {filteredHistory.map((tx) => (
                <div
                  key={tx.id}
                  style={{
                    padding: "8px 0",
                    borderBottom: "1px solid #f3f4f6",
                    fontSize: "13px",
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    gap: "6px",
                  }}
                >
                  <div style={{ wordBreak: "break-word" }}>
                    <strong>{tx.type}</strong> · {tx.productName} · <strong>{tx.quantity}</strong> ({tx.note})
                  </div>
                  <span style={{ color: "#6b7280", whiteSpace: "nowrap" }}>{tx.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .inventory-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1.35fr);
          gap: 20px;
          align-items: start;
        }
        @media (max-width: 860px) {
          .inventory-grid {
            grid-template-columns: minmax(0, 1fr);
          }
        }
      `}</style>
    </div>
  );
}

const boxStyle = {
  background: "#ffffff",
  borderRadius: "12px",
  padding: "18px",
  border: "1px solid #e5e7eb",
  minWidth: 0,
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
  width: "100%",
  boxSizing: "border-box",
  padding: "9px 12px",
  borderRadius: "8px",
  border: "1px solid #d1d5db",
  fontSize: "14px",
  background: "#fff",
};

const primaryBtn = {
  width: "100%",
  padding: "11px",
  borderRadius: "8px",
  border: "none",
  background: "#2563eb",
  color: "#fff",
  fontWeight: 600,
  cursor: "pointer",
  marginTop: "4px",
};

const smallBtn = {
  padding: "5px 10px",
  borderRadius: "6px",
  border: "1px solid #d1d5db",
  background: "#f9fafb",
  color: "#111827",
  fontSize: "12px",
  cursor: "pointer",
};
