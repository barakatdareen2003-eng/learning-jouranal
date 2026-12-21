# Stock Studio - Next.js Rebuild and Verification Documentation

## Links
- GitHub Repository: `https://github.com/barakatdareen2003-eng/learning-jouranal`
- Live Demo: `Pending deployment`

## 1. Walkthrough (Written Summary)
1. **Fresh Clone & Navigation:**
   After running `npm ci`, `npm run build`, and `npm start` from the project root without moving any files, all three routes load properly: **Overview** (`/`), **Inventory** (`/inventory`), and **Restock Draft** (`/restock-draft`).
2. **Inventory Screen & Mobile Responsiveness:**
   - The **Inventory** page includes live search (by item name, SKU, or category), category/status filters, and a **Return** movement type alongside **Sale** and **Restock**.
   - Valid quantities (`1–1000`) update both stock levels and the movement history log together. Invalid inputs (`0`, `-3`, `2.5`, `1001`) and oversells are blocked with clear error messages.
   - The layout adapts to smaller screens using a single-column grid and a horizontally scrollable table container inside the card so the page fits on mobile without sideways scrolling.
3. **Restock Draft Isolation:**
   Editing quantities in **Restock Draft** only saves draft values. On-hand stock and movement history remain unchanged until clicking **Apply**.
4. **Failed Save & Retry Handling:**
   - When **Simulate Save Failure** is enabled (or storage fails), attempting a movement or applying a draft displays an explicit error banner and leaves stock and history unchanged both on screen and after refreshing the page.
   - Disabling the failure condition and clicking **Retry Save** persists the state successfully, and values remain intact after refresh.
   - If saved data in `localStorage` is corrupted or unreadable, the app displays a warning and does **not** automatically overwrite or wipe the stored value.

## 2. Design Decisions and User Workflow
- Workspace Roles:
  - **Overview:** Focuses on what needs attention first using clear border alerts for low and out-of-stock items.
  - **Inventory:** Focuses on inspecting item details, searching by name or SKU, filtering, and running validated stock actions (Sale, Restock, Return) on a responsive layout without horizontal scrolling on mobile.
  - **Restock Draft:** Plans restock quantities without changing on-hand stock or history until applied.
- **Selection State during Search:** Items remain selectable via click or keyboard (`Tab` and `Enter`), and the action panel stays clear about the selected item.
- **Storage Safety:** Reset removes only `stock_studio_*` keys in `localStorage` and leaves unrelated browser keys untouched. Corrupted or unreadable saved data is never overwritten automatically.

## 3. Test Verification Matrix (Expected vs. Actual)
| Scenario | Expected | Actual | Status |
| :--- | :--- | :--- | :--- |
| Fresh Clone Build & Start | `npm ci`, `npm run build`, and `npm start` succeed; `/`, `/inventory`, and `/restock-draft` open | Verified on fresh run with all three routes loading | PASS |
| Valid Sale (qty 3) | Decreases stock by 3 units and adds a log entry together | Stock decreased by 3 and history recorded together | PASS |
| Oversell Check (stock 4, sell 5) | Blocks sale and keeps stock and history unchanged | Sale rejected; stock and history unchanged | PASS |
| Boundary Max (restock 1000) | Accepts 1000 units and updates stock and history | Accepted 1000 units and updated state | PASS |
| Over Limit (restock 1001) | Rejects 1001 units with a clear error message | Rejected with validation error | PASS |
| Non-Integer / Zero / Negative (2.5, 0, -3) | Rejects invalid numbers with a clear error message | Rejected with validation error | PASS |
| Draft Edit Isolation | Editing `/restock-draft` leaves stock and history unchanged until Apply | Stock and history stayed unchanged until Apply | PASS |
| Save Failure then Retry | First save fails with error (no partial update on screen or after refresh); retry succeeds and persists | Error shown on failure, state unchanged after refresh, then saved and persisted on retry | PASS |
| Corrupted Storage Read | Shows warning without overwriting unreadable saved data | Warning shown; `localStorage` not overwritten automatically | PASS |
| Isolated Reset | Clears `stock_studio_*` keys while
