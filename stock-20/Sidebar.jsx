

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Overview" },
  { href: "/inventory", label: "Inventory" },
  { href: "/restock-draft", label: "Restock Draft" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      style={{
        width: "240px",
        background: "#111827",
        color: "#f9fafb",
        padding: "24px 16px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        minHeight: "100vh",
      }}
    >
      <div>
        <div style={{ marginBottom: "28px", padding: "0 8px" }}>
          <div style={{ fontSize: "18px", fontWeight: 700 }}>Stock Studio</div>
          <div style={{ fontSize: "12px", color: "#9ca3af", marginTop: "4px" }}>
            Inventory & Restock Console
          </div>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  padding: "10px 14px",
                  borderRadius: "8px",
                  textDecoration: "none",
                  fontSize: "14px",
                  fontWeight: active ? 600 : 400,
                  background: active ? "#2563eb" : "transparent",
                  color: active ? "#ffffff" : "#d1d5db",
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div style={{ fontSize: "12px", color: "#9ca3af", padding: "0 8px" }}>
        Local persistence active
      </div>
    </aside>
  );
}
