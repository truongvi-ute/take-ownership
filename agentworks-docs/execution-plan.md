# Execution Plan — Take Ownership

## Goal
Build all 6 missing frontend pages for the Take Ownership web shop in one pass. Backend is complete.

## Scope
- Brownfield: scaffold + backend done; 6 page stubs to fill.
- Not in scope: sign-in, payment, image upload, dark mode, phone layout.

## Work items

| # | Page | Route | Key features |
|---|---|---|---|
| 1 | ProductPage | `/product/:id` | Photo, grade badge, battery bar, qty picker, add to cart |
| 2 | CartPage | `/cart` | Line items, qty controls, remove, subtotal/shipping/total |
| 3 | CheckoutPage | `/checkout` | 4 required fields, validation, createOrder, navigate to confirmation |
| 4 | ConfirmationPage | `/confirmation` | Order code, total from router state |
| 5 | AdminProducts | `/admin/products` | Table of products, add/edit modal form |
| 6 | AdminOrders | `/admin/orders` | Table newest-first, status badges |

## Decisions
- Cart state lives in React context (`useCart`) — no localStorage needed for base requirement.
- Shipping threshold replicated in frontend display (500.000 ₫) to match `backend/app/rules.py`.
- Admin form opens as a modal overlay (no separate route) to keep routing simple.
- Battery field hidden when category = Accessory.
- Image field accepts relative path string (matches seed format).

## Sequence
1. Read all existing files (backend routes, models, api.ts, App.tsx, hooks, components).
2. Build all 6 pages.
3. Commit: `Build: all 6 frontend pages`.
4. Add agentworks-docs top-level files (this file, requirements.md).
5. Commit: `Define: agentworks-docs requirements and execution plan`.

## Status
- [x] ProductPage — done
- [x] CartPage — done
- [x] CheckoutPage — done
- [x] ConfirmationPage — done
- [x] AdminProducts — done
- [x] AdminOrders — done
