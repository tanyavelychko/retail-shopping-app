# Web app

A browser version of the `mobile/` app. It talks to the same NestJS BFF in `bff/` and reproduces the mobile app's screens and behaviour: product list, product detail, cart, and checkout result.

## Stack

| Concern | Choice |
|---|---|
| Build / dev server | Vite |
| UI | React 19 + TypeScript |
| Routing | React Router |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| HTTP | axios |
| State | React Context + `useReducer` (same pattern as mobile) |

The BFF is a plain REST API with CORS enabled and no auth, so a static single-page app is enough. No BFF changes were needed.

---

## How to run

Start the BFF first (see the root `SOLUTION.md`), then:

```bash
cd web
npm install
npm run dev
```

The app runs on `http://localhost:5173`.

The API base URL comes from `VITE_API_BASE_URL` (see `.env.example`). It defaults to `http://localhost:3000`. Copy `.env.example` to `.env` to change it.

### Other scripts

```bash
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build locally
```

---

## Structure (`web/src/`)

```
main.tsx                   # entry point
App.tsx                    # router, header (title, back, cart button)
index.css                  # Tailwind import + theme colours
api/client.ts              # axios instance + all API functions
context/CartContext.tsx    # CartProvider + reducer + cart actions
types/index.ts             # shared TypeScript types
utils/format.ts            # formatPrice, formatDate
screens/
  ProductListScreen.tsx
  ProductDetailScreen.tsx
  CartScreen.tsx
  CheckoutResultScreen.tsx
components/
  CartHeaderButton.tsx
  QuantityPicker.tsx
  ProductInfo.tsx
  AddToCartSection.tsx
  CartItemRow.tsx
  CartSummary.tsx
  OrderSuccess.tsx
  OrderFailure.tsx
  Spinner.tsx
```

The file and component names deliberately mirror `mobile/src/` so the two apps are easy to compare.

## Routes

| Path | Screen |
|---|---|
| `/` | Product list |
| `/products/:productId` | Product detail |
| `/cart` | Cart |
| `/order` | Checkout result (success or failure) |

The cart icon with its item-count badge is in the header on every screen except `/order`. The back button is shown on every screen except `/` and `/order`.

---

## Behaviour carried over from mobile

These were kept as-is because they were needed on mobile:

- **Cart persistence:** the `cartId` is stored in `localStorage` (mobile uses AsyncStorage) and restored on load. If the BFF no longer knows the cart (404), the local cart is cleared.
- **Stock display:** available stock is `stock - reservedStock`. The product list is re-fetched each time it is shown.
- **After adding to cart,** the product detail screen bumps `reservedStock` locally rather than re-fetching.
- **Cart screen:**
  - Quantity pickers are capped at the line's `availableStock`.
  - Items over the available stock are flagged, and checkout is blocked until they are removed.
  - See "Cart expiry" below for how the 2-minute inactivity release is handled.
- **Checkout:** the local cart is cleared after checkout whether it succeeds or fails, because the BFF discards the cart on a failed checkout. The result screen then shows the order or the unavailable items.
- **Prices** are integer pence, formatted as `£X.XX`.

## Cart expiry

The BFF releases a cart's stock and deletes the cart after 2 minutes of inactivity. The web app (and the mobile app, identically):
- polls `GET /cart/:id` every 30 seconds from `CartProvider`, so expiry is noticed on any screen (reading a cart does not count as activity on the BFF);
- treats a `404` from the poll, or from any add / update / remove / checkout, as "cart expired": the local cart is cleared and a dismissible notice is shown ("Your cart expired after 2 minutes of inactivity and its items were released.");
- starts a fresh cart transparently if the user adds an item after the old one expired; a checkout that hits a `404` stays on the cart screen instead of showing a failure page.

## Differences from mobile (web-specific)

- **Routing:** URLs replace the navigation stack, so pages are linkable and refresh-safe. `/order` receives its data through router state, so reloading it redirects to the product list.
- **Cart restore on reload:** `CartProvider` exposes a `hydrated` flag, and the cart screen waits for it. Without this, reloading `/cart` would briefly show an empty cart while the stored cart was still loading.
- **Small hardening, with no change to the happy path:**
  - Checkout errors that don't have the `{ reason, insufficientItems }` shape (for example a network failure or an empty cart) fall back to a generic message instead of crashing the result screen.
  - `extractErrorMessage` no longer throws when an error has no `response` (for example a network error).
  - The add-to-cart handler catches its own failure, so there is no unhandled rejection. The error is still stored in the cart context, as on mobile.

## Known gaps / not yet done

- **No automated tests yet.** Planned for later. A natural fit is Vitest + React Testing Library, mirroring the mobile tests for the cart reducer, `QuantityPicker` and `ProductListScreen`.
- **Discounts endpoint unused:** `getDiscounts` is in the API client, but no screen uses it, as on mobile.
