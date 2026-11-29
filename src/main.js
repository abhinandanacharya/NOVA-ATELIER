import './styles/main.css';
import 'nova-alert/dist/nova-alert.css';
import NovaAlert from 'nova-alert';
import MyLang from 'nova-deooratives';
import { CATEGORIES, PRODUCTS } from './data/products.js';
import {
  state,
  storeWatcher,
  watchHistory,
  addToCart,
  updateCartQty,
  removeCartItem,
  clearCart,
  applyPromoCode,
  clearPromoCode
} from './state/store.js';
import {
  homeTemplate,
  categoryTemplate,
  productDetailTemplate,
  cartTemplate,
  checkoutTemplate,
  orderSuccessTemplate,
  ordersHistoryTemplate
} from './templates/views.js';

const viewRoot = document.getElementById('view-root');
const headerCartCount = document.getElementById('header-cart-count');
const watchEventCount = document.getElementById('watch-event-count');
const inspectorDrawer = document.getElementById('nova-inspector');
const inspectorBackdrop = document.getElementById('inspector-backdrop');
const inspectorWatchLog = document.getElementById('inspector-watch-log');
const inspectorMylangStats = document.getElementById('inspector-mylang-stats');

let uiState = {
  selectedColor: '',
  detailQty: 1,
  showAddressForm: false,
  renderCount: 0
};

// Configure nova-deooratives (MyLang)
MyLang.config = {
  maxIterations: 50_000,
  warnOnError: true,
  delimiters: ['{{', '}}']
};

function parseRoute() {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  const parts = hash.split('/').filter(Boolean);
  if (parts.length === 0) return { name: 'home' };
  if (parts[0] === 'category') return { name: 'category', slug: parts[1] || 'all' };
  if (parts[0] === 'product' && parts[1]) return { name: 'product', id: parts[1] };
  if (parts[0] === 'cart') return { name: 'cart' };
  if (parts[0] === 'checkout') return { name: 'checkout' };
  if (parts[0] === 'order-success' && parts[1]) return { name: 'order-success', id: parts[1] };
  if (parts[0] === 'orders') return { name: 'orders' };
  return { name: 'home' };
}

function getFilteredProducts() {
  const { category, search, sort, maxPrice } = state.filters;
  const q = search.trim().toLowerCase();

  let list = PRODUCTS.filter((p) => {
    if (category !== 'all' && p.category !== category) return false;
    if (p.price > Number(maxPrice)) return false;
    if (q && !`${p.name} ${p.shortDesc} ${p.categoryLabel}`.toLowerCase().includes(q)) return false;
    return true;
  });

  if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
  else if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
  else list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));

  return list;
}

function updateHeaderBadges() {
  headerCartCount.textContent = String(state.billing.itemCount || 0);
  watchEventCount.textContent = String(watchHistory.length);
}

function updateInspector() {
  if (inspectorMylangStats) {
    MyLang.render(
      `<div style="display:flex; gap:12px; font-size:12px; font-family:var(--mono);">
        <span>Renders: <strong>{{ renders }}</strong></span>
        <span>Version: <strong>{{ version }}</strong></span>
      </div>`,
      inspectorMylangStats,
      { scope: { renders: uiState.renderCount, version: MyLang.version || '2.0.1' } }
    );
  }

  if (inspectorWatchLog) {
    if (watchHistory.length === 0) {
      inspectorWatchLog.innerHTML = `<div class="watch-empty">Interact with the store to see batched state diffs…</div>`;
    } else {
      MyLang.render(
        `<for of="entries" as="e">
          <div class="watch-entry">
            <div class="watch-path">{{ e.path }} <span style="color:var(--text-dim);">({{ e.time }})</span></div>
            <div class="watch-diff">{{ e.oldValue }} → {{ e.value }}</div>
          </div>
        </for>`,
        inspectorWatchLog,
        { scope: { entries: watchHistory.slice(0, 12) } }
      );
    }
  }
}

function highlightNav(route) {
  document.querySelectorAll('.nav-link').forEach((el) => {
    const r = el.getAttribute('data-route');
    const active =
      (route.name === 'home' && r === 'home') ||
      (route.name === 'category' && route.slug === 'all' && r === 'category') ||
      (route.name === 'category' && r === `category-${route.slug}`);
    el.classList.toggle('active', active);
  });
}

function renderRoute() {
  const route = parseRoute();
  highlightNav(route);
  uiState.renderCount += 1;

  if (route.name === 'home') {
    const featuredProducts = PRODUCTS.filter((p) => p.featured);
    MyLang.render(homeTemplate, viewRoot, {
      scope: {
        categories: CATEGORIES,
        products: PRODUCTS,
        featuredProducts
      }
    });
  } else if (route.name === 'category') {
    if (route.slug && route.slug !== state.filters.category && window.location.hash.includes('/category/')) {
      storeWatcher.pause();
      state.filters.category = route.slug;
      storeWatcher.resume();
    }
    const activeCat = CATEGORIES.find((c) => c.slug === state.filters.category) || CATEGORIES[0];
    MyLang.render(categoryTemplate, viewRoot, {
      scope: {
        categories: CATEGORIES,
        filters: state.filters,
        activeCategoryName: activeCat.name,
        activeCategoryDesc: activeCat.description,
        filteredProducts: getFilteredProducts()
      }
    });
  } else if (route.name === 'product') {
    const product = PRODUCTS.find((p) => p.id === route.id) || PRODUCTS[0];
    if (!uiState.selectedColor || !product.colors.includes(uiState.selectedColor)) {
      uiState.selectedColor = product.colors[0];
    }
    const relatedProducts = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);
    MyLang.render(productDetailTemplate, viewRoot, {
      scope: {
        product,
        selectedColor: uiState.selectedColor,
        detailQty: uiState.detailQty,
        relatedProducts
      }
    });
  } else if (route.name === 'cart') {
    MyLang.render(cartTemplate, viewRoot, {
      scope: {
        cart: state.cart,
        billing: state.billing,
        promo: state.promo
      }
    });
  } else if (route.name === 'checkout') {
    MyLang.render(checkoutTemplate, viewRoot, {
      scope: {
        cart: state.cart,
        billing: state.billing,
        promo: state.promo,
        customer: state.customer,
        addresses: state.addresses,
        selectedAddressId: state.selectedAddressId,
        checkout: state.checkout,
        showAddressForm: uiState.showAddressForm
      }
    });
  } else if (route.name === 'order-success') {
    const order = state.orders.find((o) => o.id === route.id) || null;
    MyLang.render(orderSuccessTemplate, viewRoot, {
      scope: { order }
    });
  } else if (route.name === 'orders') {
    MyLang.render(ordersHistoryTemplate, viewRoot, {
      scope: { orders: state.orders }
    });
  }

  updateHeaderBadges();
  updateInspector();
}

// Re-render on reactive state changes from nova-state-watch
storeWatcher.watch((changes) => {
  updateHeaderBadges();
  updateInspector();

  const route = parseRoute();
  const touchedFilters = changes.some((c) => c.path.startsWith('filters.'));
  const touchedCartOrPromo = changes.some((c) => c.path.startsWith('cart') || c.path.startsWith('promo'));
  const touchedCheckout = changes.some(
    (c) => c.path.startsWith('checkout') || c.path.startsWith('addresses') || c.path === 'selectedAddressId'
  );

  if (route.name === 'category' && touchedFilters) renderRoute();
  else if (route.name === 'cart' && touchedCartOrPromo) renderRoute();
  else if (route.name === 'checkout' && (touchedCheckout || touchedCartOrPromo)) renderRoute();
});

// Route change listener
window.addEventListener('hashchange', () => {
  uiState.detailQty = 1;
  uiState.selectedColor = '';
  renderRoute();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Delegated click handlers inside viewRoot
viewRoot.addEventListener('click', async (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) return;
  const action = target.getAttribute('data-action');

  if (action === 'add-to-cart') {
    const id = target.getAttribute('data-id');
    const product = PRODUCTS.find((p) => p.id === id);
    if (!product) return;
    addToCart(product, product.colors[0], 1);
    NovaAlert.toast({
      type: 'success',
      title: 'Added to cart',
      text: `${product.name} (${product.colors[0]})`
    });
  } else if (action === 'set-category') {
    const slug = target.getAttribute('data-category');
    state.filters.category = slug;
    window.location.hash = slug === 'all' ? '#/category' : `#/category/${slug}`;
  } else if (action === 'reset-filters') {
    state.filters.category = 'all';
    state.filters.search = '';
    state.filters.sort = 'featured';
    state.filters.maxPrice = 500;
  } else if (action === 'select-color') {
    uiState.selectedColor = target.getAttribute('data-color');
    renderRoute();
  } else if (action === 'detail-qty') {
    const delta = Number(target.getAttribute('data-delta'));
    uiState.detailQty = Math.max(1, Math.min(20, uiState.detailQty + delta));
    renderRoute();
  } else if (action === 'add-detail-cart') {
    const id = target.getAttribute('data-id');
    const product = PRODUCTS.find((p) => p.id === id);
    if (!product) return;
    addToCart(product, uiState.selectedColor || product.colors[0], uiState.detailQty);
    NovaAlert.toast({
      type: 'success',
      title: `Added ${uiState.detailQty}× to cart`,
      text: `${product.name} — ${uiState.selectedColor || product.colors[0]}`
    });
  } else if (action === 'buy-now') {
    const id = target.getAttribute('data-id');
    const product = PRODUCTS.find((p) => p.id === id);
    if (!product) return;
    addToCart(product, uiState.selectedColor || product.colors[0], uiState.detailQty);
    window.location.hash = '#/checkout';
  } else if (action === 'cart-qty') {
    const idx = Number(target.getAttribute('data-index'));
    const delta = Number(target.getAttribute('data-delta'));
    updateCartQty(idx, delta);
  } else if (action === 'remove-cart-item') {
    const idx = Number(target.getAttribute('data-index'));
    const item = state.cart[idx];
    const ok = await NovaAlert.confirm({
      type: 'warning',
      title: 'Remove item?',
      text: `Remove ${item ? item.name : 'this item'} from your cart?`,
      confirmLabel: 'Remove',
      cancelLabel: 'Keep'
    });
    if (ok) {
      removeCartItem(idx);
      NovaAlert.toast({ type: 'info', title: 'Item removed' });
    }
  } else if (action === 'clear-cart') {
    const ok = await NovaAlert.confirm({
      type: 'warning',
      title: 'Clear shopping cart?',
      text: 'This will remove all items currently in your bag.',
      confirmLabel: 'Clear All',
      cancelLabel: 'Cancel'
    });
    if (ok) {
      clearCart();
      NovaAlert.toast({ type: 'info', title: 'Cart cleared' });
    }
  } else if (action === 'clear-promo') {
    clearPromoCode();
    NovaAlert.toast({ type: 'info', title: 'Promo code removed' });
  } else if (action === 'select-address') {
    state.selectedAddressId = target.getAttribute('data-id');
  } else if (action === 'toggle-new-address') {
    uiState.showAddressForm = !uiState.showAddressForm;
    renderRoute();
  } else if (action === 'set-shipping') {
    state.checkout.shippingMethod = target.getAttribute('data-method');
  } else if (action === 'set-payment') {
    state.checkout.paymentMethod = target.getAttribute('data-method');
  } else if (action === 'place-order') {
    await handlePlaceOrder();
  }
});

// Delegated input & change handlers
viewRoot.addEventListener('input', (e) => {
  if (e.target.id === 'filter-search-input') {
    state.filters.search = e.target.value;
  } else if (e.target.hasAttribute('data-customer-field')) {
    const field = e.target.getAttribute('data-customer-field');
    state.customer[field] = e.target.value;
  }
});

viewRoot.addEventListener('change', (e) => {
  if (e.target.id === 'filter-sort-select') {
    state.filters.sort = e.target.value;
  } else if (e.target.id === 'filter-price-select') {
    state.filters.maxPrice = Number(e.target.value);
  }
});

// Delegated form submissions
viewRoot.addEventListener('submit', (e) => {
  if (e.target.id === 'promo-form') {
    e.preventDefault();
    const input = document.getElementById('promo-input');
    const found = applyPromoCode(input?.value);
    if (found) {
      NovaAlert.toast({ type: 'success', title: `Promo ${found.code} applied!`, text: found.label });
    } else {
      NovaAlert.fire({
        type: 'error',
        title: 'Invalid promo code',
        text: 'Try NOVA10, SAVE25, or FREESHIP.'
      });
    }
  } else if (e.target.id === 'new-address-form') {
    e.preventDefault();
    const fd = new FormData(e.target);
    const newId = `addr-${Date.now()}`;
    state.addresses.push({
      id: newId,
      label: fd.get('label') || 'Other',
      recipient: fd.get('recipient') || state.customer.fullName,
      street: fd.get('street'),
      city: fd.get('city'),
      state: fd.get('state'),
      postalCode: fd.get('postalCode'),
      country: fd.get('country') || 'United States',
      isDefault: false
    });
    state.selectedAddressId = newId;
    uiState.showAddressForm = false;
    NovaAlert.toast({ type: 'success', title: 'Address saved & selected' });
  }
});

async function handlePlaceOrder() {
  if (!state.customer.fullName.trim() || !state.customer.email.trim() || !state.customer.phone.trim()) {
    NovaAlert.fire({
      type: 'warning',
      title: 'Missing customer details',
      text: 'Please fill in your full name, email, and phone number.'
    });
    return;
  }

  const addr = state.addresses.find((a) => a.id === state.selectedAddressId);
  if (!addr) {
    NovaAlert.fire({
      type: 'warning',
      title: 'Select a shipping address',
      text: 'Please choose or add a shipping address before placing your order.'
    });
    return;
  }

  const confirmed = await NovaAlert.confirm({
    type: 'info',
    title: `Confirm Order ($${state.billing.total})?`,
    text: `Ship ${state.billing.itemCount} item(s) to ${addr.street}, ${addr.city}.`,
    confirmLabel: 'Place Order',
    cancelLabel: 'Review'
  });

  if (!confirmed) return;

  const orderId = 'NV-' + Math.floor(100000 + Math.random() * 900000);
  const newOrder = {
    id: orderId,
    createdAt: new Date().toLocaleString(),
    customer: { ...state.customer },
    address: { ...addr },
    shippingMethod: state.checkout.shippingMethod.toUpperCase(),
    paymentMethod: state.checkout.paymentMethod.toUpperCase(),
    items: state.cart.map((i) => ({ ...i })),
    billing: { ...state.billing }
  };

  state.orders.unshift(newOrder);
  clearCart();
  clearPromoCode();

  await NovaAlert.fire({
    type: 'success',
    title: 'Order Placed Successfully!',
    text: `Order #${orderId} is confirmed. Thank you for shopping with Nova Atelier.`,
    confirmLabel: 'View Receipt'
  });

  window.location.hash = `#/order-success/${orderId}`;
}

// Header promo copy button
document.querySelectorAll('.promo-copy-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const code = btn.getAttribute('data-promo');
    navigator.clipboard?.writeText(code).catch(() => {});
    NovaAlert.toast({ type: 'success', title: `Copied ${code}`, text: 'Apply it at checkout or cart!' });
  });
});

// Inspector Drawer controls
function openInspector() {
  inspectorDrawer.classList.add('open');
  inspectorBackdrop.classList.add('open');
  inspectorDrawer.setAttribute('aria-hidden', 'false');
}

function closeInspector() {
  inspectorDrawer.classList.remove('open');
  inspectorBackdrop.classList.remove('open');
  inspectorDrawer.setAttribute('aria-hidden', 'true');
}

document.getElementById('btn-inspector')?.addEventListener('click', openInspector);
document.getElementById('close-inspector')?.addEventListener('click', closeInspector);
inspectorBackdrop?.addEventListener('click', closeInspector);

document.querySelectorAll('[data-demo-alert]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const kind = btn.getAttribute('data-demo-alert');
    if (kind === 'toast') {
      NovaAlert.toast({ type: 'success', title: 'NovaAlert Toast', text: 'Spring-animated notification!' });
    } else if (kind === 'fire') {
      NovaAlert.fire({ type: 'success', title: 'NovaAlert Modal', text: 'Zero-dependency drawn SVG icon & spring easing.' });
    } else if (kind === 'confirm') {
      const res = await NovaAlert.confirm({
        type: 'info',
        title: 'NovaAlert Confirm',
        text: 'Promises resolve true on confirm, false on cancel.',
        confirmLabel: 'Awesome',
        cancelLabel: 'Close'
      });
      NovaAlert.toast({ type: 'info', title: `Confirm returned: ${res}` });
    }
  });
});

// Initial render
renderRoute();
