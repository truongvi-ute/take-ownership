# Submission: Take Ownership Web Shop

## Team members
- **NGUYỄN ĐOÀN TRƯỜNG VĨ** (backend)
- **ĐÀO NGUYỄN NHẬT ANH** (frontend)

## App URL
http://localhost:5173

Run locally:
```bash
npm install
npm run seed
npm run dev
```

## What we built

### Mandatory features completed
- **Home page**: product grid with photo, name, price, grade badge, battery %. Search by name, filter by category and grade. Sold-out shown.
- **Product page**: photo, description, grade with meaning, battery bar + %, stock, quantity picker, add to cart.
- **Cart**: item count in header. Change quantities, remove lines, subtotal + shipping + total.
- **Checkout**: name, phone, email, address (all required, errors shown). Confirmation page with order code and total.
- **Admin products**: table with grade and battery. Add and edit products.
- **Admin orders**: table of orders, newest first — order code, customer, total, status.
- **Shipping rules**: free from 500.000 ₫ subtotal, else 30.000 ₫.
- **Stock management**: sold-out blocked, over-stock blocked, order decrements stock.

### Extras done
- None (ran out of time)

## What is not finished
- Phone/email validation (extras)
- Cart persistence across refresh (extras)
- Order status change in admin (extras)

## Tests
- `npm test` runs Vitest (2 tests: money format), pytest (20 tests: shipping + stock), and Playwright e2e (place order end to end).

## Setup notes
- Requires Node.js 22+, Python 3.12+ with uv, Google Chrome for Playwright e2e test.
- `npm install` installs both frontend and backend deps.
- `npm run seed` resets to the 10 sample products and clears all orders.
