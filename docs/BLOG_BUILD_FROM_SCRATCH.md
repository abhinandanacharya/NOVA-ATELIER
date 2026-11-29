# Building a Complete E-Commerce Storefront from Scratch with Nova Packages (No Framework Required)

Modern web apps don't always need a heavy virtual-DOM framework to feel reactive, structured, and polished. In this guide, we will build **NOVA ATELIER**—a complete e-commerce storefront with Home, Category Filtering, Product Details, Cart, Customer Address Management, Checkout, and Order Receipts—from an empty folder using three lightweight, zero-dependency npm packages:

- **`nova-deooratives`** (`v2.0.1`) for declarative HTML-tag templating (`<for>`, `<if>`, `<else>`, `<switch>`)
- **`nova-state-watch`** (`v1.0.3`) for Proxy-based deep reactive state with microtask batching
- **`nova-alert`** (`v1.0.0`) for spring-animated modals, confirmations, and toasts

---

## Step 1: Initialize the Project & Install Packages

Create a new directory, initialize `package.json`, and install Vite along with the three Nova packages:

```bash
mkdir nova-commerce-showcase
cd nova-commerce-showcase
npm init -y
npm install nova-deooratives nova-state-watch nova-alert
npm install -D vite
```

Update `package.json` to use ES modules (`"type": "module"`) and add Vite scripts:

```json
{
  "name": "nova-commerce-showcase",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "nova-alert": "^1.0.0",
    "nova-deooratives": "^2.0.1",
    "nova-state-watch": "^1.0.3"
  },
  "devDependencies": {
    "vite": "^6.0.0"
  }
}
```

---

## Step 2: Create the App Shell (`index.html`)

Create `index.html` with a sticky header, navigation links (`#/`, `#/category`, `#/cart`, `#/checkout`), a `<main id="view-root">` mount target where `nova-deooratives` will render each page, and an optional **Nova Stack Inspector** drawer:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>NOVA ATELIER — Modern Commerce Showcase</title>
  </head>
  <body>
    <header class="site-header">
      <div class="container header-inner">
        <a href="#/" class="brand">NOVA ATELIER</a>
        <nav class="main-nav">
          <a href="#/">Home</a>
          <a href="#/category">Shop All</a>
          <a href="#/cart">Cart (<span id="header-cart-count">0</span>)</a>
          <a href="#/checkout">Checkout</a>
        </nav>
      </div>
    </header>

    <main id="view-root"></main>

    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

---

## Step 3: Define the Product Catalog (`src/data/products.js`)

Create `src/data/products.js` containing your `CATEGORIES`, `PRODUCTS`, and `PROMO_CODES`. Each product includes `id`, `name`, `category`, `price`, `originalPrice`, `discount`, `rating`, `stock`, `colors`, `colorHex`, `image`, and a `specs` object (which we'll iterate over using `<for in="product.specs" as="key">`).

---

## Step 4: Build the Reactive Store with `nova-state-watch` (`src/state/store.js`)

Instead of writing manual event emitters or `setState` boilerplate, wrap your entire store object in `createWatch()`:

```js
import NovaWatch from 'nova-state-watch';

const { createWatch } = NovaWatch;

export const storeWatcher = createWatch({
  filters: { category: 'all', search: '', sort: 'featured', maxPrice: 500 },
  cart: [],
  promo: { code: '', type: '', value: 0, label: '' },
  customer: { fullName: '', email: '', phone: '' },
  addresses: [],
  selectedAddressId: '',
  checkout: { shippingMethod: 'standard', paymentMethod: 'card', cardLast4: '4242' },
  billing: { subtotal: 0, discount: 0, shipping: 0, tax: 0, total: 0, itemCount: 0 },
  orders: []
});

export const state = storeWatcher.proxy;
```

### Derived Billing Without Infinite Loops
When `cart`, `promo`, or `checkout.shippingMethod` changes, we want to recalculate `state.billing`. Because `recalculateBilling()` writes to `state.billing`, we wrap it in `storeWatcher.pause()` and `storeWatcher.resume()` so those derived writes don't re-trigger the watcher:

```js
export function recalculateBilling() {
  storeWatcher.pause();
  try {
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    // ... compute discount, shipping, tax, total ...
    state.billing.subtotal = subtotal;
    state.billing.total = total;
  } finally {
    storeWatcher.resume();
  }
}

storeWatcher.watch((changes) => {
  const relevant = changes.filter((c) => !c.path.startsWith('billing.'));
  if (relevant.length > 0) {
    recalculateBilling();
    localStorage.setItem('nova_atelier_state_v1', JSON.stringify(state));
  }
});
```

### Why Batching Shines Here
If a user clicks **"Reset All Filters"** and we mutate 4 fields synchronously:
```js
state.filters.category = 'all';
state.filters.search = '';
state.filters.sort = 'featured';
state.filters.maxPrice = 500;
```
`nova-state-watch` batches all 4 writes into a single microtask notification, so the UI re-renders **once**, not 4 times.

---

## Step 5: Write Declarative Templates with `nova-deooratives` (`src/templates/views.js`)

With `nova-deooratives` (`MyLang`), you write control flow directly as HTML tags:

- **Loops (`<for of="...">` and `<for in="...">`)**:
  ```html
  <for of="filteredProducts" as="p">
    <article class="product-card">
      <h3>{{ p.name }}</h3>
      <if cond="p.discount > 0">
        <span class="badge">-{{ p.discount }}%</span>
      </if>
      <button data-action="add-to-cart" data-id="{{ p.id }}">Add to Cart</button>
    </article>
  </for>
  ```
- **Conditionals (`<if>` / `<else>` inside `<if>`)**:
  ```html
  <if cond="len(cart) === 0">
    <div class="empty-state">Your cart is empty</div>
  <else>
    <for of="cart" as="item" index="i">...</for>
  </else>
  </if>
  ```
- **Switch Blocks (`<switch>` / `<case>` / `<default>`)**:
  Used in Checkout to display payment-specific fields (`'card'`, `'upi'`, or cash on delivery).

> **Tip:** Notice how `<else>` is nested **inside** `<if>` in `nova-deooratives`.

---

## Step 6: Wire Routing, Rendering, Events & `nova-alert` (`src/main.js`)

1. **Import CSS and JS**:
   ```js
   import './styles/main.css';
   import 'nova-alert/dist/nova-alert.css';
   import NovaAlert from 'nova-alert';
   import MyLang from 'nova-deooratives';
   ```
2. **Hash Router**: Parse `window.location.hash` into routes (`home`, `category`, `product`, `cart`, `checkout`, `order-success`, `orders`) and call `MyLang.render(template, viewRoot, { scope })`.
3. **Delegated Event Handling**: Attach a single `click`, `input`, `change`, and `submit` listener on `viewRoot` using `data-action="..."` attributes. Because `MyLang.render()` replaces DOM nodes on re-render, event delegation ensures listeners never go stale.
4. **Spring-Animated Feedback with `nova-alert`**:
   - **Add to Cart**: `NovaAlert.toast({ type: 'success', title: 'Added to cart', text: product.name })`
   - **Remove Cart Item / Clear Cart**: `const ok = await NovaAlert.confirm({ type: 'warning', title: 'Remove item?' })`
   - **Place Order**: Confirm via `NovaAlert.confirm(...)`, push the order into `state.orders`, clear the cart, and celebrate with `await NovaAlert.fire({ type: 'success', title: 'Order Placed Successfully!' })`.

---

## Step 7: Build & Deploy

Run the production build to verify everything bundles cleanly:

```bash
npm run build
```

Vite outputs a compact static bundle in `dist/` that you can deploy to GitHub Pages, Netlify, Vercel, or Cloudflare Pages.

---

## Summary

By combining **`nova-deooratives`**, **`nova-state-watch`**, and **`nova-alert`**, you get:
- Declarative HTML templates without JSX or a virtual DOM
- Deep reactive state with automatic microtask batching
- Polished spring-animated user feedback

Check out the full source in [src/main.js](../src/main.js), [src/state/store.js](../src/state/store.js), and [src/templates/views.js](../src/templates/views.js) to explore every detail.
