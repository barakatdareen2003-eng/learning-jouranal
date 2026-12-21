
import Sidebar from "../components/Sidebar";
import { StockProvider } from "../context/StockContext";

export const metadata = {
  title: "Stock Studio",
  description: "Inventory management, movement logs, and restock draft workflow",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          background: "#f3f4f6",
          color: "#111827",
          fontFamily: "system-ui, -apple-system, sans-serif",
          overflowX: "clip",
        }}
      >
        <StockProvider>
          <div className="app-shell">
            <Sidebar />
            <main className="app-main">{children}</main>
          </div>
        </StockProvider>
      </body>
    </html>
  );
}
