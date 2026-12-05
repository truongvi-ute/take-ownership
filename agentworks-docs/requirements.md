# Requirements: Take Ownership Web Shop

## Goal
Build a web shop for Take Ownership — a refurbished laptop/phone/tablet store — running locally, in 90 minutes.

## Scope (mandatory only)

### Store (customer-facing)
- **Home page**: product grid with photo, name, price, grade badge, battery %. Search by name (case-insensitive), filter by category and grade. Sold-out shows "Sold out".
- **Product page**: photo, description, price, grade + meaning, battery bar, stock, quantity picker, add to cart.
- **Cart**: item count in header (all units). Change quantities, remove lines, subtotal + shipping + total.
- **Checkout**: name, phone, email, address (all required, show error if empty). No online payment. Confirmation page with order code and total.

### Admin (owner-facing)
- **Products**: table with grade and battery. Add and edit products. New product can have no photo or use existing seed image.
- **Orders**: table of orders, newest first — order code, customer, total, status.

## Data model

### Product
name, category (Laptop/Phone/Tablet/Accessory), grade (A/B/C/Parts), battery (int 0–100, null for accessories), price (VND int), stock (int), description, photo (path relative to seed/)

### Order
order code, customer (name, phone, email, address), lines (product, qty, unit_price), shipping_fee, total, status (New/Shipping/Completed/Cancelled), created_at

## Rules
- Shipping: free if subtotal ≥ 500,000 VND, else 30,000 VND
- Stock: cannot buy sold-out or more than stock; placing order decrements stock
- Battery: required for Laptop/Phone/Tablet; null for Accessory
- Money display: `190.000 ₫`

## Success criteria (must pass)
1. `npm install` + `npm run dev` → home page shows all 10 seed devices with photo, price, grade, battery
2. Search by name, filter by category and grade work correctly
3. Buy end-to-end: add to cart → change qty → checkout → order code shown; stock decrements; order in admin
4. Shipping and total follow rules; sold-out and over-stock blocked
5. Admin: add/edit products; store reflects change immediately
6. All data survives restart; `npm run seed` resets to sample data
7. `npm test` passes (Vitest + pytest shipping/stock + Playwright e2e)
8. Brand: Instrument Sans font, Sea Green primary, correct grade badge colors

## Out of scope
All "Extras, if there's time" items from requirements.md
