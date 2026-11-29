import NovaWatch from 'nova-state-watch';
import { PRODUCTS, PROMO_CODES } from '../data/products.js';

const STORAGE_KEY = 'nova_atelier_state_v1';

const defaultState = {
  filters: {
    category: 'all',
    search: '',
    sort: 'featured',
    maxPrice: 500
  },
  cart: [
    {
      id: 'nova-studio-anc',
      name: 'Nova Studio ANC Headphones',
      price: 349,
      color: 'Obsidian Black',
      qty: 1,
      image: PRODUCTS[0].image
    }
  ],
  promo: {
    code: '',
    type: '',
    value: 0,
    label: ''
  },
  customer: {
    fullName: 'Aarav Mehta',
    email: 'aarav.mehta@example.com',
    phone: '+1 (415) 555-0192'
  },
  addresses: [
    {
      id: 'addr-1',
      label: 'Home',
      recipient: 'Aarav Mehta',
      street: '742 Evergreen Terrace, Apt 4B',
      city: 'San Francisco',
      state: 'CA',
      postalCode: '94107',
      country: 'United States',
      isDefault: true
    },
    {
      id: 'addr-2',
      label: 'Studio',
      recipient: 'Aarav Mehta',
      street: '210 Townsend St, Suite 300',
      city: 'San Francisco',
      state: 'CA',
      postalCode: '94107',
      country: 'United States',
      isDefault: false
    }
  ],
  selectedAddressId: 'addr-1',
  checkout: {
    shippingMethod: 'standard', // standard | express | nextday
    paymentMethod: 'card', // card | upi | cod
    cardLast4: '4242',
    orderNotes: ''
  },
  billing: {
    subtotal: 0,
    discount: 0,
    shipping: 0,
    tax: 0,
    total: 0,
    itemCount: 0
  },
  orders: []
};

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultState),
      ...parsed,
      filters: { ...defaultState.filters, ...(parsed.filters || {}) },
      promo: { ...defaultState.promo, ...(parsed.promo || {}) },
      customer: { ...defaultState.customer, ...(parsed.customer || {}) },
      checkout: { ...defaultState.checkout, ...(parsed.checkout || {}) },
      billing: { ...defaultState.billing }
    };
  } catch {
    return structuredClone(defaultState);
  }
}

const { createWatch } = NovaWatch;

export const storeWatcher = createWatch(loadSavedState());
export const state = storeWatcher.proxy;

export const watchHistory = [];

export function recalculateBilling() {
  storeWatcher.pause();
  try {
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const itemCount = state.cart.reduce((sum, item) => sum + item.qty, 0);

    let discount = 0;
    if (state.promo.code && subtotal > 0) {
      if (state.promo.type === 'percent') {
        discount = Math.round((subtotal * state.promo.value) / 100);
      } else if (state.promo.type === 'flat') {
        discount = Math.min(subtotal, state.promo.value);
      }
    }

    const afterDiscount = Math.max(0, subtotal - discount);

    let shipping = 0;
    if (subtotal > 0) {
      if (state.promo.type === 'freeship') {
        shipping = 0;
      } else if (state.checkout.shippingMethod === 'express') {
        shipping = afterDiscount >= 150 ? 0 : 14.99;
      } else if (state.checkout.shippingMethod === 'nextday') {
        shipping = 29.99;
      } else {
        shipping = afterDiscount >= 150 ? 0 : 8.99;
      }
    }

    const tax = Number((afterDiscount * 0.0825).toFixed(2));
    const total = Number((afterDiscount + shipping + tax).toFixed(2));

    state.billing.subtotal = Number(subtotal.toFixed(2));
    state.billing.discount = Number(discount.toFixed(2));
    state.billing.shipping = Number(shipping.toFixed(2));
    state.billing.tax = tax;
    state.billing.total = total;
    state.billing.itemCount = itemCount;
  } finally {
    storeWatcher.resume();
  }
}

function persistState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

// Initial billing calculation
recalculateBilling();

// Global batched watcher for telemetry + billing + persistence
storeWatcher.watch((changes) => {
  const relevant = changes.filter((c) => !c.path.startsWith('billing.'));
  if (relevant.length > 0) {
    recalculateBilling();
    persistState();
  }

  for (const ch of relevant) {
    watchHistory.unshift({
      time: new Date().toLocaleTimeString(),
      path: ch.path,
      type: ch.type,
      oldValue: summarizeVal(ch.oldValue),
      value: summarizeVal(ch.value)
    });
  }
  if (watchHistory.length > 30) watchHistory.length = 30;
});

function summarizeVal(v) {
  if (v === undefined) return 'undefined';
  if (v === null) return 'null';
  if (typeof v === 'object') {
    if (Array.isArray(v)) return `Array(${v.length})`;
    return '{…}';
  }
  const s = String(v);
  return s.length > 28 ? s.slice(0, 28) + '…' : s;
}

export function addToCart(product, color = null, qty = 1) {
  const chosenColor = color || (product.colors && product.colors[0]) || 'Standard';
  const existing = state.cart.find((i) => i.id === product.id && i.color === chosenColor);
  if (existing) {
    existing.qty = Math.min(99, existing.qty + qty);
  } else {
    state.cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      color: chosenColor,
      qty,
      image: product.image
    });
  }
}

export function updateCartQty(index, delta) {
  const item = state.cart[index];
  if (!item) return;
  const next = item.qty + delta;
  if (next <= 0) {
    state.cart.splice(index, 1);
  } else {
    item.qty = Math.min(99, next);
  }
}

export function removeCartItem(index) {
  state.cart.splice(index, 1);
}

export function clearCart() {
  state.cart.splice(0, state.cart.length);
}

export function applyPromoCode(rawCode) {
  const code = String(rawCode || '').trim().toUpperCase();
  const found = PROMO_CODES[code];
  if (!found) return null;
  state.promo.code = found.code;
  state.promo.type = found.type;
  state.promo.value = found.value;
  state.promo.label = found.label;
  return found;
}

export function clearPromoCode() {
  state.promo.code = '';
  state.promo.type = '';
  state.promo.value = 0;
  state.promo.label = '';
}
