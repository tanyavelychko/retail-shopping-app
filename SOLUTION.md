# Solution

## Repository structure rationale

Two folders, two `package.json` files. The BFF and the mobile app have nothing to share at the dependency level and putting them together would just cause version conflicts and confuse the install steps.

---

## Repo structure

```
retail-shopping-app/
├── bff/      # NestJS Backend for Frontend
└── mobile/   # Expo React Native app
```

### BFF (`bff/src/`)

```
app.module.ts
main.ts
products/
  product.entity.ts
  products.module.ts
  products.service.ts      # seed data + in-memory store + stock reservation
  products.controller.ts
discounts/
  discount.entity.ts
  discounts.module.ts
  discounts.service.ts     # discount engine (3 types)
  discounts.controller.ts
  discounts.service.spec.ts
cart/
  cart.entity.ts
  cart.module.ts
  cart.service.ts          # cart CRUD, reservations, inactivity cleanup, checkout
  cart.controller.ts
  cart.service.spec.ts
  dto/
    add-item.dto.ts
    update-item.dto.ts
```

### Mobile (`mobile/src/`)

```
api/client.ts              # axios instance + all API functions
context/CartContext.tsx    # CartProvider + useReducer + cart actions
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
__tests__/
  cartReducer.test.ts
  QuantityPicker.test.tsx
  ProductListScreen.test.tsx
```

---

## How to run

### BFF

```bash
cd bff
npm install
npm run start:dev
```

Runs on `http://localhost:3000`.

### Mobile

```bash
cd mobile
npm install
npx expo start
```

Press `a` for Android emulator or `i` for iOS simulator.

> **Android emulator note:** the emulator's `localhost` is isolated from the host machine. Run `adb reverse tcp:3000 tcp:3000` once after the emulator boots to forward port 3000 from host to emulator. The API base URL in `src/api/client.ts` is already set to `http://localhost:3000`.

---

## Architecture decisions

### Navigation
A single flat stack: `ProductList → ProductDetail → Cart → CheckoutResult`. Shopping is a linear journey so a flat stack keeps back-navigation simple and predictable. The cart icon is in the header on every screen so you can jump to it at any point.

### State management
Cart state lives in a `CartContext` (using `useReducer`) that wraps the whole app. It felt like the right fit for this scope — one source of truth for the cart without reaching for a third-party library. Screens just call actions like `addToCart` or `updateCartItem` and don't need to think about the API layer.

### Component architecture
Screens handle data fetching and pass data down to presentational components. Components only hold local state when it's purely UI (e.g. the "Added ✓" flash in `AddToCartSection`). Shared types live in `types/index.ts` and formatting helpers in `utils/format.ts`.

---

## Testing strategy

- **BFF unit tests** focused on the business logic that's easy to get wrong: discount calculations, stock reservation maths, cart operations, and inactivity release.
- **BFF e2e tests** spin up the full NestJS app and drive it over HTTP to catch wiring issues (controllers, pipes, modules) for the main cart journey.
- **Mobile tests** cover the cart reducer (pure state transitions), `QuantityPicker` (boundary behaviour), and `ProductListScreen` (rendering and error states). I skipped component tests that would just be re-testing React Native itself.

---

## How to run tests

### BFF unit tests

```bash
cd bff
npm test
```

27 tests across `DiscountsService` and `CartService`.

### BFF end-to-end tests

```bash
cd bff
npm run test:e2e
```

9 tests covering the full cart journey via HTTP (create cart → add items → checkout success and failure).

### Mobile tests

```bash
cd mobile
npm test
```

19 tests across the cart reducer, `QuantityPicker` component, and `ProductListScreen`.

---

## Discount engine

Three discount types are applied in a fixed order:

### 1. `PERCENTAGE_OFF_PRODUCT`

A percentage reduction applied to a specific product's line total.

Example: *20% Off Wireless Earbuds* — the line total for `prod-3` is multiplied by 0.8.

### 2. `BUY_N_GET_ONE_FREE`

Applied per line item. The number of free units is `floor(quantity / (N + 1))`, and the saving is `freeUnits × unitPrice`.

Example: *Buy 2 USB-C Cables, Get 1 Free* — buying 3 cables costs the same as 2; buying 6 costs the same as 4.

### 3. `CART_THRESHOLD`

Applied to the subtotal *after* all product-level discounts. If the adjusted subtotal meets or exceeds the threshold, a percentage is taken off the whole cart.

Example: *10% Off Orders Over £50* — if the post-discount subtotal is ≥ £50, 10% is deducted.

**Application order:** product-level discounts (types 1 and 2) are applied first; the cart threshold (type 3) is applied to the resulting subtotal. This means a product discount can prevent a cart threshold from triggering if it brings the total below the threshold.

---

## Data persistence

All data is held in-memory using `Map` instances inside NestJS services. Seed data is loaded once in each service constructor at startup. No database is used; restarting the BFF resets all state.

---

## Stock reservation

When a product is added to a cart or its quantity is increased, the difference is reserved immediately (`reservedStock` is incremented). Available stock exposed via the API is always `stock - reservedStock`.

Reservations are released automatically when a cart has been inactive for more than 2 minutes. A `setInterval` runs every 30 seconds inside `CartService.onModuleInit()` and releases any cart that has not been mutated within the inactivity window. The cart is removed together with its reservations: the reserved stock returns to the pool, and the cart can no longer be changed or checked out (requests for it return `404`). Reading a cart (`GET /cart/:id`) does not count as activity.

The mobile app polls the cart every 30 seconds (in `CartProvider`, so it works on any screen). When the BFF reports the cart is gone — from the poll, or from any add / update / remove / checkout that hits a `404` — the app clears its local cart and shows an "expired" notice that the user can dismiss. Adding an item after expiry transparently starts a fresh cart. Items whose cart quantity exceeds currently available stock are flagged in the UI and checkout is blocked until they are removed.

On checkout, the BFF re-validates that available stock covers each item. If any item falls short, a `409` is returned with per-item detail and the reservation is released. On success, actual stock is decremented and the reservation is cleared.

---

## Assumptions

- Prices are stored and transmitted as integers in pence to avoid floating-point rounding errors. The mobile app formats them as `£X.XX` for display.
- A cart is identified by a `cartId` persisted in AsyncStorage, so it survives app restarts. If the BFF is restarted and the cart no longer exists, the app clears the local cart automatically. There is no login or user identity.
- The inactivity timeout (2 minutes) and cleanup interval (30 seconds) are intentionally short to make the behaviour easy to observe during a demo. Because cleanup runs every 30 seconds, a cart is removed between 2:00 and 2:30 after its last change, and the app notices within a further 30 seconds.
- An expired cart is deleted rather than kept with its reservations released. Keeping it would leave items in the cart that no longer hold stock, which makes checkout validation ambiguous. A customer who wants to continue simply starts a new cart.
- Stock reservation happens at add-to-cart time, not at checkout. This means two users can compete for the same stock; the first to add wins the reservation.
- The discount seed data is hardcoded. There is no admin API to create or modify discounts at runtime.
