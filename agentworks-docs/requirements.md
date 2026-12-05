# Requirements — Take Ownership Web Shop

See full requirements: [`define/requirements/requirements.md`](define/requirements/requirements.md)

## Summary

Build a web shop for Take Ownership (refurbished laptops, phones, tablets) with:

**Store:** Home (grid + search/filter), Product detail, Cart, Checkout, Confirmation.
**Admin:** Products (add/edit), Orders (table).

Stack: React + Vite + TypeScript frontend, FastAPI + SQLite backend. See `docs/requirements.md` for the full spec.

## Success criteria
1. `npm run dev` → home shows 10 sample devices with photo, price, grade, battery.
2. Search/filter by name, category, grade work correctly.
3. Customer can buy end-to-end: add to cart → checkout → confirmation. Stock decrements.
4. Shipping: free ≥ 500.000 ₫, else 30.000 ₫. Sold-out / over-stock blocked.
5. Admin can add and edit products; store reflects changes immediately.
6. Data survives restart. `npm run seed` resets to sample data.
7. `npm test` passes (Vitest + pytest + Playwright E2E).
8. Brand from `docs/BRAND.md` is followed throughout.
