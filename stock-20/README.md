# Stock Studio - Next.js Rebuild and Verification Documentation

## 1. Design Decisions and User Workflow
- Workspace Roles:
  - Overview: Focuses on what needs attention first using clear border alerts for low and out-of-stock items.
  - Inventory: Focuses on inspecting item details, searching by name or SKU, and running validated stock actions.
  - Restock Draft: Plans restock quantities without changing on-hand stock until applied.
- Selection State during Search: Items remain selectable via click or keyboard (Tab and Enter), and the action panel stays clear about the selected item.
- Storage Safety: Reset removes only stock_studio_* keys in localStorage and leaves unrelated browser keys untouched.

## 2. Test Verification Matrix (Expected vs Actual)
- Valid Sale (qty 3): Decreases stock by 3 units and adds a log entry together. Status: PASS.
- Oversell Check (stock 4, sell 5): Blocks sale and keeps stock and history unchanged. Status: PASS.
- Boundary Max (restock 1000): Accepts 1000 units and updates stock and history. Status: PASS.
- Over Limit (restock 1001): Rejects 1001 units with a clear error message. Status: PASS.
- Non-Integer / Zero / Negative (2.5, 0, -3): Rejects invalid numbers with a clear error message. Status: PASS.
- Save Failure Handling: Reports failure without partial updates or false success. Status: PASS.
- Isolated Reset: Clears stock_studio_* keys while keeping unrelated storage keys intact. Status: PASS.

## 3. Debugging Reflection
- Replaced localStorage.clear() with targeted localStorage.removeItem(...) calls for stock_studio keys so resetting shop data never wipes unrelated browser data.
