# NOVA ATELIER — Complete E-Commerce Showcase

**NOVA ATELIER** is a complete, framework-free e-commerce storefront built with Vanilla JavaScript + Vite to showcase three zero-dependency npm packages working together in a real-world production architecture:

- **[`nova-deooratives`](https://www.npmjs.com/package/nova-deooratives)** (`v2.0.1`) — HTML-tag-based templating & scripting language (`MyLang`)
- **[`nova-state-watch`](https://www.npmjs.com/package/nova-state-watch)** (`v1.0.3`) — Deep reactive Proxy state watcher with microtask batching
- **[`nova-alert`](https://www.npmjs.com/package/nova-alert)** (`v1.0.0`) — Spring-animated modals, confirmation dialogs, and toasts

> 📖 **Want to build this yourself?** Read the complete step-by-step tutorial in **[docs/BLOG_BUILD_FROM_SCRATCH.md](./docs/BLOG_BUILD_FROM_SCRATCH.md)**.

---

## ✨ E-Commerce Features

| Page / Route | Features Included |
| :--- | :--- |
| **Home (`#/`)** | Hero banner, category showcase grid, featured products with discount & stock badges |
| **Category & Shop (`#/category`, `#/category/:slug`)** | Category filter pills, live search, price ceiling filter, sort (`featured`, `price-asc`, `price-desc`, `rating`), empty-state fallback |
| **Product Detail (`#/product/:id`)** | Color/finish swatch selector, stock indicator, quantity stepper, "Add to Cart" & "Buy Now", dynamic specs table, related products |
| **Shopping Cart (`#/cart`)** | Item quantity steppers, item removal & clear-cart confirmations, promo code engine (`NOVA10`, `SAVE25`, `FREESHIP`), live billing summary |
| **Customer Details & Checkout (`#/checkout`)** | Contact details form, saved shipping addresses selector, "+ Add New Address" form, delivery speed (`standard`, `express`, `nextday`), payment method (`card`, `upi`, `cod`), order review |
| **Order Receipt & History (`#/order-success/:id`, `#/orders`)** | Full itemized receipt, shipping & payment breakdown, persistent order history |
| **Nova Stack Live Inspector** | Slide-over drawer in the header showing real-time `nova-state-watch` Proxy diffs, `nova-deooratives` render counts, and interactive `nova-alert` triggers |

---

## 🏗️ Architecture Overview

```mermaid
flowchart LR
    U[User Interaction / DOM Event] -->|Mutates Proxy| SW["nova-state-watch (createWatch)"]
    SW -->|Batches Changes per Tick| B["recalculateBilling() + localStorage"]
    SW -->|Notifies Route Subscribers| R["Hash Router (src/main.js)"]
    R -->|Passes Scope + HTML Template| ND["nova-deooratives (MyLang.render)"]
    ND -->|Renders Safe DOM Nodes| DOM["#view-root"]
    U -->|Confirm / Feedback| NA["nova-alert (fire / confirm / toast)"]
```

---

## 📦 Deep Dive: The 3 Nova Packages

### 1. `nova-deooratives` (`v2.0.1`) — HTML-Tag Scripting Language (`MyLang`)

#### What It Is
`nova-deooratives` lets you write loops, conditionals, switch statements, variables, and functional array operations (`<for>`, `<if>`, `<else>`, `<switch>`, `<map>`, `<filter>`, `<reduce>`, `<let>`) directly as custom HTML tags, rendered into real DOM nodes by `MyLang.render()`.

#### Why Use It & Key Benefits
- **No Framework Lock-in or JSX Compiler**: Write declarative templates in plain strings or `<script type="text/mylang">` without React, Vue, or Babel.
- **Tiny Footprint**: ~7 KB ESM / ~8 KB UMD (min+gzip), zero runtime dependencies.
- **Built-in XSS Protection**: Uses a strict expression allowlist (`Math`, `Array`, `Object`, `String`, `Number`, `Boolean`, `len`, `array`, `range`, `keys`, etc.) and blocks `window`, `document`, `eval`, `Function`, `fetch`, and `localStorage` inside template expressions. Interpolations write DOM text nodes rather than raw `innerHTML`.
- **Safety Cap**: `maxIterations` (default `50,000`) prevents accidental infinite loops.

#### How It Works
1. You pass a template string, a target DOM element, and a `{ scope }` object to `MyLang.render(templateHTML, container, { scope })`.
2. `MyLang` parses custom control-flow tags (`<for>`, `<if>`, `<switch>`, etc.), creates isolated `Object.create(null)` scopes to prevent prototype poisoning, evaluates `{{ expr }}` in `"use strict"` mode against the allowlist, and mounts standard DOM nodes into `container`.
3. In this app, interactive events are handled cleanly via event delegation on `#view-root` (`data-action="..."`), keeping templates purely declarative.

#### Where It Is Used in This Project
- [src/templates/views.js](src/templates/views.js) — All 7 view templates (`homeTemplate`, `categoryTemplate`, `productDetailTemplate`, `cartTemplate`, `checkoutTemplate`, `orderSuccessTemplate`, `ordersHistoryTemplate`).
- [src/main.js](src/main.js) — `MyLang.config` setup, route rendering (`MyLang.render(...)`), and live telemetry rendering in the Nova Stack Inspector.

#### How to Use It
```js
import MyLang from 'nova-deooratives';

MyLang.config = {
  maxIterations: 50_000,
  warnOnError: true,
  delimiters: ['{{', '}}']
};

const template = `
  <if cond="len(cart) === 0">
    <p>Your cart is empty.</p>
  <else>
    <for of="cart" as="item" index="i">
      <div>{{ i + 1 }}. {{ item.name }} — \${{ item.price * item.qty }}</div>
    </for>
  </else>
  </if>
`;

MyLang.render(template, document.getElementById('view-root'), {
  scope: { cart: state.cart }
});
```

---

### 2. `nova-state-watch` (`v1.0.3`) — Deep Reactive Proxy State Watcher

#### What It Is
`nova-state-watch` is a tiny (~2 KB unminified, zero dependencies) deep reactive state watcher built on JavaScript `Proxy`. You mutate plain objects and arrays naturally (`state.cart.push(...)`, `state.filters.category = 'audio'`) and receive batched change notifications.

#### Why Use It & Key Benefits
- **Natural Mutations**: No `setState()`, reducers, or immutable spread boilerplate—mutate nested objects and arrays directly.
- **Microtask Batching**: Multiple synchronous property writes in a single handler (e.g., resetting 4 filter fields at once) flush together in **one** microtask callback instead of triggering 4 redundant re-renders or billing recalculations.
- **Stable Proxy References**: Uses a `WeakMap` cache so repeated property accesses return the exact same Proxy reference.
- **Path-Level & Global Watching**: Subscribe globally with `watcher.watch(fn)` or to specific dotted/wildcard paths with `watcher.watchPath('cart.*', fn)`.
- **Pause & Resume**: Temporarily silence notifications with `watcher.pause()` / `watcher.resume()` when computing derived fields (like `state.billing`) to avoid infinite update loops.

#### How It Works
1. `createWatch(initialState)` recursively wraps plain objects and arrays in `Proxy` traps (`set`, `deleteProperty`).
2. Built-in objects with internal slots (like `Date`) are left unwrapped so methods like `.getTime()` never throw.
3. On mutation, changes (`{ path, pathArr, value, oldValue, type }`) are queued into `_changes` and scheduled on a microtask (`Promise.resolve().then(...)` / `queueMicrotask`), unless `{ batch: false }` is passed.
4. When the microtask flushes, all `watch()` and matching `watchPath()` listeners are invoked once with the batched change list.

#### Where It Is Used in This Project
- [src/state/store.js](src/state/store.js) — Wraps the entire store (`filters`, `cart`, `promo`, `customer`, `addresses`, `selectedAddressId`, `checkout`, `billing`, `orders`). Automatically runs `recalculateBilling()` (using `pause()`/`resume()`), persists to `localStorage`, and records live diffs into `watchHistory`.
- [src/main.js](src/main.js) — Subscribes to `storeWatcher.watch()` to update header badges, refresh the Live Inspector log, and re-render only the active route when relevant state paths change.

#### How to Use It
```js
import NovaWatch from 'nova-state-watch';

const { createWatch } = NovaWatch;
const watcher = createWatch({
  filters: { category: 'all', maxPrice: 500 },
  cart: []
});

const state = watcher.proxy;

watcher.watch((changes, currentState) => {
  console.log('Batched changes:', changes);
});

// Mutating multiple fields synchronously fires the watcher ONCE:
state.filters.category = 'audio';
state.filters.maxPrice = 250;
```

---

### 3. `nova-alert` (`v1.0.0`) — Spring-Animated Alerts, Confirms & Toasts

#### What It Is
`nova-alert` is a zero-dependency, SweetAlert-style modal, confirmation dialog, and toast notification library featuring spring-easing transitions, drawn SVG icons, and a clean Promise-based API.

#### Why Use It & Key Benefits
- **Drop-In Simplicity**: `fire()`, `confirm()`, and `toast()` cover all user feedback patterns with zero external dependencies.
- **Promise-Based `confirm()`**: `await NovaAlert.confirm(...)` resolves to `true` or `false`, making destructive action guards (like clearing the cart or placing an order) clean and readable.
- **Polished Motion**: Built-in spring animations, animated SVG check/cross paths, and auto-dismiss progress bars.

#### How It Works
1. Import both the JS module (`import NovaAlert from 'nova-alert'`) and its stylesheet (`import 'nova-alert/dist/nova-alert.css'`).
2. Calling `NovaAlert.toast()`, `NovaAlert.fire()`, or `NovaAlert.confirm()` creates accessible modal/toast DOM nodes with drawn SVG icons (`success`, `error`, `warning`, `info`), applies spring CSS transitions, and returns a `Promise<boolean>` when the user confirms or dismisses.

#### Where It Is Used in This Project
- [src/main.js](src/main.js):
  - `NovaAlert.toast()` — "Added to cart", "Promo applied", "Address saved & selected", "Copied NOVA10".
  - `NovaAlert.confirm()` — Confirming item removal from cart, clearing the entire cart, and confirming final order placement.
  - `NovaAlert.fire()` — Invalid promo code alert, missing customer/address validation warnings, and the celebratory "Order Placed Successfully!" modal.

#### How to Use It
```js
import NovaAlert from 'nova-alert';
import 'nova-alert/dist/nova-alert.css';

// Toast notification
NovaAlert.toast({
  type: 'success',
  title: 'Added to cart',
  text: 'Nova Studio ANC Headphones'
});

// Confirmation dialog
const confirmed = await NovaAlert.confirm({
  type: 'warning',
  title: 'Clear shopping cart?',
  text: 'This will remove all items currently in your bag.',
  confirmLabel: 'Clear All',
  cancelLabel: 'Cancel'
});

if (confirmed) {
  // proceed
}
```

---

## 📁 Project Structure

```text
nova-env/
├── index.html                      # App shell, sticky header, footer & Nova Stack Inspector drawer
├── package.json                    # Dependencies: nova-deooratives, nova-state-watch, nova-alert, vite
├── docs/
│   └── BLOG_BUILD_FROM_SCRATCH.md  # Step-by-step developer blog tutorial
└── src/
    ├── main.js                     # Hash router, MyLang rendering, NovaAlert & delegated events
    ├── data/
    │   └── products.js             # Catalog categories, 8 products, and promo codes
    ├── state/
    │   └── store.js                # nova-state-watch Proxy store, billing engine & localStorage sync
    ├── templates/
    │   └── views.js                # nova-deooratives HTML-tag templates for every page
    └── styles/
        └── main.css                # Responsive dark-glassmorphism storefront theme
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js `>= 18`
- npm `>= 9`

### Installation & Local Development
```bash
git clone <your-repo-url>
cd nova-env
npm install
npm run dev
```
Open `http://localhost:5173/` in your browser.

### Production Build
```bash
npm run build
npm run preview
```

---

## 🌐 Hosting on GitHub Pages (Storefront + Blog)

This repository is pre-configured to deploy **both** the live storefront (`index.html`) and the styled tutorial blog (`blog.html`) to GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) and [`vite.config.js`](vite.config.js) (`base: './'`).

1. Push your `main` branch to GitHub:
   ```bash
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. On GitHub, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. GitHub Actions will automatically build `dist/` and publish:
   - Storefront: `https://<your-username>.github.io/<your-repo>/`
   - Build Blog: `https://<your-username>.github.io/<your-repo>/blog.html`

### Demo Promo Codes
Try these in the Cart page (`#/cart`):
- `NOVA10` — 10% off your order
- `SAVE25` — $25 flat discount
- `FREESHIP` — Free express shipping

---

## 📄 License

MIT
