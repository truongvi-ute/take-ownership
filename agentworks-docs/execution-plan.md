# Execution Plan

## Phases

### Phase 1 — Project scaffold (target: ~20 min)
- `package.json` at root with npm workspaces, 4 npm scripts (install/dev/seed/test)
- `pyproject.toml` + `uv.lock` for backend
- `backend/app/` skeleton: main.py, db.py, models.py
- `backend/seed.py` loading seed/seed-products.json
- `frontend/` Vite + React + TypeScript setup
- Verify: `npm install` runs, `npm run seed` creates DB, `npm run dev` starts both

### Phase 2 — Backend API (target: ~20 min)
- GET /products (with search, category, grade filter)
- GET /products/{id}
- GET /categories, GET /grades
- POST /cart/checkout → creates order, decrements stock
- GET /admin/products, POST /admin/products, PUT /admin/products/{id}
- GET /admin/orders
- Static file serving for seed/images/
- backend/rules/shipping.py + stock.py with pytest tests

### Phase 3 — Frontend store (target: ~25 min)
- `frontend/src/api.ts` — all API calls
- Shared components: Header (cart count), GradeBadge, BatteryBar, MoneyFormat
- Home page: product grid, search, category + grade filters
- Product page: detail view, quantity picker, add to cart
- Cart page: line items, quantities, subtotal/shipping/total
- Checkout page: form with validation, POST order
- Confirmation page: order code + total

### Phase 4 — Frontend admin + tests (target: ~15 min)
- AdminProducts page: table, add form, edit form
- AdminOrders page: table newest-first
- Vitest unit tests for MoneyFormat and shipping display
- Playwright e2e: add to cart → checkout → confirm order code

### Phase 5 — Verify and submit (target: ~10 min)
- `npm test` → fix any failures
- Manual check of all 8 success criteria
- Write SUBMISSION.md
- Commit and push

## Commit cadence
At least 5 commits spread over 45+ minutes:
1. `Define: requirements and plan`
2. `Build: scaffold and backend`
3. `Build: frontend store`
4. `Build: admin and tests`
5. `Deploy: submission`
