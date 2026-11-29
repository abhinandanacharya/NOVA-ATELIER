export const homeTemplate = `
  <section class="hero">
    <div class="container">
      <div class="hero-card">
        <div>
          <div class="hero-eyebrow">
            <span>✦</span>
            <span>Powered by Nova Ecosystem</span>
          </div>
          <h1>Precision Objects for Modern Living.</h1>
          <p class="hero-lead">
            A complete e-commerce storefront built to showcase <strong>nova-deooratives</strong> (HTML-tag templating),
            <strong>nova-state-watch</strong> (batched Proxy state), and <strong>nova-alert</strong> (spring-animated modals &amp; toasts).
          </p>
          <div class="hero-cta">
            <a href="#/category" class="btn btn-primary btn-lg">Explore Catalog</a>
            <a href="#/checkout" class="btn btn-outline btn-lg">Go to Checkout</a>
          </div>
          <div class="hero-packages">
            <span class="pkg-chip"><strong>nova-deooratives</strong> &lt;for&gt; &lt;if&gt; &lt;switch&gt;</span>
            <span class="pkg-chip"><strong>nova-state-watch</strong> Proxy + Batch</span>
            <span class="pkg-chip"><strong>nova-alert</strong> Spring UI</span>
          </div>
        </div>
        <div class="hero-visual">
          <div class="hero-image-frame">
            <img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85" alt="Nova Studio ANC" />
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="section-head">
        <div>
          <h2>Shop by Category</h2>
          <p>Rendered declaratively with <code>&lt;for of="categories"&gt;</code></p>
        </div>
        <a href="#/category" class="btn btn-sm btn-outline">View All →</a>
      </div>
      <div class="category-grid">
        <for of="categories" as="cat">
          <if cond="cat.id !== 'all'">
            <a href="#/category/{{ cat.slug }}" class="category-card">
              <span class="category-dot" style="background: {{ cat.accent }};"></span>
              <h3>{{ cat.name }}</h3>
              <p>{{ cat.description }}</p>
            </a>
          </if>
        </for>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="section-head">
        <div>
          <h2>Featured Releases</h2>
          <p>Filtered &amp; rendered via <code>nova-deooratives</code> tags</p>
        </div>
        <a href="#/category" class="btn btn-sm btn-secondary">Browse All {{ len(products) }} Items</a>
      </div>
      <div class="product-grid">
        <for of="featuredProducts" as="p">
          <article class="product-card">
            <a href="#/product/{{ p.id }}" class="product-thumb">
              <img src="{{ p.image }}" alt="{{ p.name }}" loading="lazy" />
              <if cond="p.badge">
                <span class="product-badge">{{ p.badge }}</span>
              </if>
              <if cond="p.discount > 0">
                <span class="product-discount-tag">-{{ p.discount }}%</span>
              </if>
            </a>
            <div class="product-body">
              <div class="product-cat">{{ p.categoryLabel }}</div>
              <a href="#/product/{{ p.id }}" class="product-title">{{ p.name }}</a>
              <p class="product-desc">{{ p.shortDesc }}</p>
              <div class="product-meta">
                <div class="price-group">
                  <span class="price-now">\${{ p.price }}</span>
                  <if cond="p.discount > 0">
                    <span class="price-old">\${{ p.originalPrice }}</span>
                  </if>
                </div>
                <span class="rating-pill">★ {{ p.rating }}</span>
              </div>
              <div class="product-actions">
                <button class="btn btn-primary btn-sm" data-action="add-to-cart" data-id="{{ p.id }}">Add to Cart</button>
                <a href="#/product/{{ p.id }}" class="btn btn-outline btn-sm">Details</a>
              </div>
            </div>
          </article>
        </for>
      </div>
    </div>
  </section>
`;

export const categoryTemplate = `
  <div class="container">
    <div class="page-header">
      <h1>{{ activeCategoryName }}</h1>
      <p>{{ activeCategoryDesc }} · Showing <strong>{{ len(filteredProducts) }}</strong> products</p>
    </div>

    <div class="filter-toolbar">
      <div class="filter-pills">
        <for of="categories" as="cat">
          <button
            class="filter-pill {{ cat.slug === filters.category ? 'active' : '' }}"
            data-action="set-category"
            data-category="{{ cat.slug }}"
          >
            {{ cat.name }}
          </button>
        </for>
      </div>

      <div class="filter-controls">
        <input
          type="search"
          class="input"
          id="filter-search-input"
          placeholder="Search products…"
          value="{{ filters.search }}"
        />
        <select class="select" id="filter-sort-select">
          <option value="featured" {{ filters.sort === 'featured' ? 'selected' : '' }}>Sort: Featured</option>
          <option value="price-asc" {{ filters.sort === 'price-asc' ? 'selected' : '' }}>Price: Low to High</option>
          <option value="price-desc" {{ filters.sort === 'price-desc' ? 'selected' : '' }}>Price: High to Low</option>
          <option value="rating" {{ filters.sort === 'rating' ? 'selected' : '' }}>Highest Rated</option>
        </select>
        <select class="select" id="filter-price-select">
          <option value="500" {{ filters.maxPrice == 500 ? 'selected' : '' }}>Up to $500</option>
          <option value="250" {{ filters.maxPrice == 250 ? 'selected' : '' }}>Under $250</option>
          <option value="150" {{ filters.maxPrice == 150 ? 'selected' : '' }}>Under $150</option>
        </select>
      </div>
    </div>

    <if cond="len(filteredProducts) === 0">
      <div class="empty-state">
        <h3>No products match your filters</h3>
        <p>Try clearing your search query or expanding your price range.</p>
        <button class="btn btn-primary" data-action="reset-filters">Reset All Filters</button>
      </div>
    <else>
      <div class="product-grid">
        <for of="filteredProducts" as="p">
          <article class="product-card">
            <a href="#/product/{{ p.id }}" class="product-thumb">
              <img src="{{ p.image }}" alt="{{ p.name }}" loading="lazy" />
              <if cond="p.badge">
                <span class="product-badge">{{ p.badge }}</span>
              </if>
              <if cond="p.discount > 0">
                <span class="product-discount-tag">-{{ p.discount }}%</span>
              </if>
            </a>
            <div class="product-body">
              <div class="product-cat">{{ p.categoryLabel }}</div>
              <a href="#/product/{{ p.id }}" class="product-title">{{ p.name }}</a>
              <p class="product-desc">{{ p.shortDesc }}</p>
              <div class="product-meta">
                <div class="price-group">
                  <span class="price-now">\${{ p.price }}</span>
                  <if cond="p.discount > 0">
                    <span class="price-old">\${{ p.originalPrice }}</span>
                  </if>
                </div>
                <span class="rating-pill">★ {{ p.rating }} ({{ p.reviewCount }})</span>
              </div>
              <div class="product-actions">
                <button class="btn btn-primary btn-sm" data-action="add-to-cart" data-id="{{ p.id }}">Add to Cart</button>
                <a href="#/product/{{ p.id }}" class="btn btn-outline btn-sm">Details</a>
              </div>
            </div>
          </article>
        </for>
      </div>
    </else>
    </if>
  </div>
`;

export const productDetailTemplate = `
  <div class="container">
    <div class="breadcrumb">
      <a href="#/">Home</a>
      <span>/</span>
      <a href="#/category/{{ product.category }}">{{ product.categoryLabel }}</a>
      <span>/</span>
      <span>{{ product.name }}</span>
    </div>

    <div class="detail-grid">
      <div class="detail-gallery">
        <img src="{{ product.image }}" alt="{{ product.name }}" />
      </div>

      <div class="detail-info">
        <div class="product-cat">{{ product.categoryLabel }} · ★ {{ product.rating }} ({{ product.reviewCount }} reviews)</div>
        <h1>{{ product.name }}</h1>

        <div class="detail-price-row">
          <span class="detail-price">\${{ product.price }}</span>
          <if cond="product.discount > 0">
            <span class="price-old">\${{ product.originalPrice }}</span>
          </if>
          <if cond="product.stock <= 5">
            <span class="stock-badge stock-low">Only {{ product.stock }} left in stock</span>
          <else>
            <span class="stock-badge stock-ok">In Stock ({{ product.stock }} ready to ship)</span>
          </else>
          </if>
        </div>

        <p class="detail-desc">{{ product.description }}</p>

        <span class="variant-label">Finish: <strong>{{ selectedColor }}</strong></span>
        <div class="color-swatches">
          <for of="product.colors" as="c" index="i">
            <button
              class="swatch-btn {{ c === selectedColor ? 'active' : '' }}"
              data-action="select-color"
              data-color="{{ c }}"
            >
              <span class="swatch-dot" style="background: {{ product.colorHex[i] }};"></span>
              <span>{{ c }}</span>
            </button>
          </for>
        </div>

        <div class="detail-buy-row">
          <div class="qty-stepper">
            <button data-action="detail-qty" data-delta="-1">−</button>
            <span id="detail-qty-val">{{ detailQty }}</span>
            <button data-action="detail-qty" data-delta="1">+</button>
          </div>
          <button class="btn btn-primary btn-lg" data-action="add-detail-cart" data-id="{{ product.id }}">
            Add to Cart — \${{ product.price * detailQty }}
          </button>
          <button class="btn btn-secondary btn-lg" data-action="buy-now" data-id="{{ product.id }}">
            Buy Now
          </button>
        </div>

        <h3 style="font-size: 15px; margin-bottom: 10px;">Technical Specifications</h3>
        <table class="specs-table">
          <for in="product.specs" as="key">
            <tr>
              <th>{{ key }}</th>
              <td>{{ product.specs[key] }}</td>
            </tr>
          </for>
        </table>
      </div>
    </div>

    <section class="section">
      <div class="section-head">
        <div>
          <h2>You Might Also Like</h2>
        </div>
      </div>
      <div class="product-grid">
        <for of="relatedProducts" as="p">
          <article class="product-card">
            <a href="#/product/{{ p.id }}" class="product-thumb">
              <img src="{{ p.image }}" alt="{{ p.name }}" loading="lazy" />
            </a>
            <div class="product-body">
              <div class="product-cat">{{ p.categoryLabel }}</div>
              <a href="#/product/{{ p.id }}" class="product-title">{{ p.name }}</a>
              <div class="product-meta">
                <span class="price-now">\${{ p.price }}</span>
                <button class="btn btn-primary btn-sm" data-action="add-to-cart" data-id="{{ p.id }}">Add</button>
              </div>
            </div>
          </article>
        </for>
      </div>
    </section>
  </div>
`;

export const cartTemplate = `
  <div class="container">
    <div class="page-header">
      <h1>Shopping Cart</h1>
      <p>{{ billing.itemCount }} item(s) in your bag · Reactive totals powered by <code>nova-state-watch</code></p>
    </div>

    <if cond="len(cart) === 0">
      <div class="empty-state">
        <h3>Your cart is empty</h3>
        <p>Explore our curated audio, wearables, and workspace objects.</p>
        <a href="#/category" class="btn btn-primary">Start Shopping</a>
      </div>
    <else>
      <div class="two-col-layout">
        <div class="panel">
          <div class="panel-title">
            <span>Cart Items</span>
            <button class="btn btn-sm btn-danger-outline" data-action="clear-cart">Clear Cart</button>
          </div>
          <div>
            <for of="cart" as="item" index="i">
              <div class="cart-item">
                <img src="{{ item.image }}" alt="{{ item.name }}" class="cart-item-img" />
                <div>
                  <a href="#/product/{{ item.id }}" class="cart-item-name">{{ item.name }}</a>
                  <div class="cart-item-meta">Finish: {{ item.color }} · Unit: \${{ item.price }}</div>
                  <div style="margin-top: 10px;">
                    <div class="qty-stepper">
                      <button data-action="cart-qty" data-index="{{ i }}" data-delta="-1">−</button>
                      <span>{{ item.qty }}</span>
                      <button data-action="cart-qty" data-index="{{ i }}" data-delta="1">+</button>
                    </div>
                  </div>
                </div>
                <div class="cart-item-controls">
                  <strong style="font-size: 16px;">\${{ item.price * item.qty }}</strong>
                  <button class="btn btn-sm btn-danger-outline" data-action="remove-cart-item" data-index="{{ i }}">Remove</button>
                </div>
              </div>
            </for>
          </div>
        </div>

        <div class="panel">
          <div class="panel-title">Order Summary</div>
          <div class="summary-row">
            <span>Subtotal</span>
            <span>\${{ billing.subtotal }}</span>
          </div>
          <if cond="billing.discount > 0">
            <div class="summary-row discount">
              <span>Discount ({{ promo.code }})</span>
              <span>-\${{ billing.discount }}</span>
            </div>
          </if>
          <div class="summary-row">
            <span>Estimated Shipping</span>
            <span><if cond="billing.shipping === 0">FREE<else>\${{ billing.shipping }}</else></if></span>
          </div>
          <div class="summary-row">
            <span>Estimated Tax (8.25%)</span>
            <span>\${{ billing.tax }}</span>
          </div>
          <div class="summary-total">
            <span>Total</span>
            <span>\${{ billing.total }}</span>
          </div>

          <form class="promo-form" id="promo-form">
            <input type="text" class="input" id="promo-input" placeholder="Promo: NOVA10, SAVE25, FREESHIP" value="{{ promo.code }}" />
            <button type="submit" class="btn btn-outline">Apply</button>
          </form>
          <if cond="promo.code">
            <div style="display:flex; justify-content:space-between; align-items:center; font-size:12.5px; color:var(--green); margin-bottom:14px;">
              <span>Applied: {{ promo.label }}</span>
              <button class="btn btn-sm btn-outline" data-action="clear-promo">Remove</button>
            </div>
          </if>

          <a href="#/checkout" class="btn btn-primary btn-lg btn-block">Proceed to Checkout →</a>
        </div>
      </div>
    </else>
    </if>
  </div>
`;

export const checkoutTemplate = `
  <div class="container">
    <div class="page-header">
      <h1>Customer Details &amp; Checkout</h1>
      <p>Complete your shipping address, delivery preference, and payment method</p>
    </div>

    <if cond="len(cart) === 0">
      <div class="empty-state">
        <h3>No items to check out</h3>
        <p>Add products to your cart before proceeding to checkout.</p>
        <a href="#/category" class="btn btn-primary">Browse Products</a>
      </div>
    <else>
      <div class="two-col-layout">
        <div style="display: flex; flex-direction: column; gap: 20px;">
          <!-- 1. Customer Details -->
          <div class="panel">
            <div class="panel-title">1. Customer Contact Details</div>
            <div class="form-grid">
              <div class="form-field full">
                <label for="cust-name">Full Name</label>
                <input id="cust-name" class="input" type="text" value="{{ customer.fullName }}" data-customer-field="fullName" required />
              </div>
              <div class="form-field">
                <label for="cust-email">Email Address</label>
                <input id="cust-email" class="input" type="email" value="{{ customer.email }}" data-customer-field="email" required />
              </div>
              <div class="form-field">
                <label for="cust-phone">Phone Number</label>
                <input id="cust-phone" class="input" type="tel" value="{{ customer.phone }}" data-customer-field="phone" required />
              </div>
            </div>
          </div>

          <!-- 2. Shipping Address -->
          <div class="panel">
            <div class="panel-title">
              <span>2. Shipping Address</span>
              <button class="btn btn-sm btn-outline" data-action="toggle-new-address">
                <if cond="showAddressForm">Cancel<else>+ Add New Address</else></if>
              </button>
            </div>

            <div class="address-grid">
              <for of="addresses" as="addr">
                <div
                  class="address-card {{ addr.id === selectedAddressId ? 'selected' : '' }}"
                  data-action="select-address"
                  data-id="{{ addr.id }}"
                >
                  <span class="address-label-badge">{{ addr.label }}</span>
                  <div style="font-weight: 600; font-size: 14px;">{{ addr.recipient }}</div>
                  <div style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">
                    {{ addr.street }}<br />
                    {{ addr.city }}, {{ addr.state }} {{ addr.postalCode }}<br />
                    {{ addr.country }}
                  </div>
                </div>
              </for>
            </div>

            <if cond="showAddressForm">
              <form id="new-address-form" class="form-grid" style="padding-top: 14px; border-top: 1px solid var(--border);">
                <div class="form-field">
                  <label>Address Label</label>
                  <input name="label" class="input" placeholder="e.g. Home, Office" required />
                </div>
                <div class="form-field">
                  <label>Recipient Name</label>
                  <input name="recipient" class="input" value="{{ customer.fullName }}" required />
                </div>
                <div class="form-field full">
                  <label>Street &amp; Apartment</label>
                  <input name="street" class="input" placeholder="123 Market St, Apt 5A" required />
                </div>
                <div class="form-field">
                  <label>City</label>
                  <input name="city" class="input" placeholder="San Francisco" required />
                </div>
                <div class="form-field">
                  <label>State / Province</label>
                  <input name="state" class="input" placeholder="CA" required />
                </div>
                <div class="form-field">
                  <label>Postal Code</label>
                  <input name="postalCode" class="input" placeholder="94105" required />
                </div>
                <div class="form-field">
                  <label>Country</label>
                  <input name="country" class="input" value="United States" required />
                </div>
                <div class="form-field full">
                  <button type="submit" class="btn btn-secondary">Save &amp; Select Address</button>
                </div>
              </form>
            </if>
          </div>

          <!-- 3. Delivery & Payment -->
          <div class="panel">
            <div class="panel-title">3. Delivery Speed &amp; Payment</div>
            <label class="variant-label">Shipping Method</label>
            <div class="option-cards" style="margin-bottom: 18px;">
              <button
                type="button"
                class="option-card {{ checkout.shippingMethod === 'standard' ? 'selected' : '' }}"
                data-action="set-shipping"
                data-method="standard"
              >
                <strong>Standard (4-6 days)</strong>
                <span>Free over $150 · $8.99</span>
              </button>
              <button
                type="button"
                class="option-card {{ checkout.shippingMethod === 'express' ? 'selected' : '' }}"
                data-action="set-shipping"
                data-method="express"
              >
                <strong>Express (2-3 days)</strong>
                <span>Free over $150 · $14.99</span>
              </button>
              <button
                type="button"
                class="option-card {{ checkout.shippingMethod === 'nextday' ? 'selected' : '' }}"
                data-action="set-shipping"
                data-method="nextday"
              >
                <strong>Next-Day Air</strong>
                <span>Guaranteed · $29.99</span>
              </button>
            </div>

            <label class="variant-label">Payment Method</label>
            <div class="option-cards" style="margin-bottom: 14px;">
              <button
                type="button"
                class="option-card {{ checkout.paymentMethod === 'card' ? 'selected' : '' }}"
                data-action="set-payment"
                data-method="card"
              >
                <strong>Credit / Debit Card</strong>
                <span>Visa •••• {{ checkout.cardLast4 }}</span>
              </button>
              <button
                type="button"
                class="option-card {{ checkout.paymentMethod === 'upi' ? 'selected' : '' }}"
                data-action="set-payment"
                data-method="upi"
              >
                <strong>Instant Wallet / UPI</strong>
                <span>Zero-fee instant pay</span>
              </button>
              <button
                type="button"
                class="option-card {{ checkout.paymentMethod === 'cod' ? 'selected' : '' }}"
                data-action="set-payment"
                data-method="cod"
              >
                <strong>Cash on Delivery</strong>
                <span>Pay upon arrival</span>
              </button>
            </div>

            <switch value="checkout.paymentMethod">
              <case match="'card'">
                <div class="form-grid" style="margin-top: 12px;">
                  <div class="form-field full">
                    <label>Card Number (Demo)</label>
                    <input class="input" value="4242 •••• •••• 4242" readonly />
                  </div>
                </div>
              </case>
              <case match="'upi'">
                <div class="form-grid" style="margin-top: 12px;">
                  <div class="form-field full">
                    <label>Wallet / UPI ID</label>
                    <input class="input" placeholder="name@upi" value="aarav@nova" />
                  </div>
                </div>
              </case>
              <default>
                <p style="font-size: 13px; color: var(--text-muted); margin-top: 8px;">
                  You will pay \${{ billing.total }} in cash or mobile tap when your courier arrives.
                </p>
              </default>
            </switch>
          </div>
        </div>

        <!-- Right Column: Order Review -->
        <div class="panel">
          <div class="panel-title">Order Review ({{ billing.itemCount }})</div>
          <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:14px;">
            <for of="cart" as="item">
              <div style="display:flex; justify-content:space-between; font-size:13.5px; gap:10px;">
                <span style="color:var(--text-muted);">{{ item.qty }}× {{ item.name }} ({{ item.color }})</span>
                <strong>\${{ item.price * item.qty }}</strong>
              </div>
            </for>
          </div>

          <div style="border-top: 1px solid var(--border); padding-top: 10px;">
            <div class="summary-row"><span>Subtotal</span><span>\${{ billing.subtotal }}</span></div>
            <if cond="billing.discount > 0">
              <div class="summary-row discount"><span>Promo ({{ promo.code }})</span><span>-\${{ billing.discount }}</span></div>
            </if>
            <div class="summary-row">
              <span>Shipping</span>
              <span><if cond="billing.shipping === 0">FREE<else>\${{ billing.shipping }}</else></if></span>
            </div>
            <div class="summary-row"><span>Tax (8.25%)</span><span>\${{ billing.tax }}</span></div>
            <div class="summary-total"><span>Total Due</span><span>\${{ billing.total }}</span></div>
          </div>

          <button class="btn btn-primary btn-lg btn-block" style="margin-top: 18px;" data-action="place-order">
            Place Order — \${{ billing.total }}
          </button>
          <p style="font-size: 12px; color: var(--text-dim); text-align: center; margin-top: 10px;">
            Protected by NovaWatch reactive billing &amp; NovaAlert confirmation
          </p>
        </div>
      </div>
    </else>
    </if>
  </div>
`;

export const orderSuccessTemplate = `
  <div class="container">
    <if cond="!order">
      <div class="empty-state" style="margin-top: 40px;">
        <h3>Order not found</h3>
        <p>This order reference is unavailable.</p>
        <a href="#/" class="btn btn-primary">Return Home</a>
      </div>
    <else>
      <div class="success-hero">
        <div class="success-check">✓</div>
        <h1 style="font-size: 28px; margin-bottom: 6px;">Order Confirmed!</h1>
        <p style="color: var(--text-muted); margin-bottom: 20px;">
          Order <strong>#{{ order.id }}</strong> placed on {{ order.createdAt }} · Confirmation sent to <strong>{{ order.customer.email }}</strong>
        </p>

        <div class="form-grid" style="margin-bottom: 20px; background: rgba(0,0,0,0.25); padding: 16px; border-radius: 12px;">
          <div>
            <div style="font-size:12px; color:var(--text-dim); text-transform:uppercase;">Shipping To</div>
            <div style="font-size:14px; margin-top:4px;">
              <strong>{{ order.address.recipient }}</strong> ({{ order.address.label }})<br />
              {{ order.address.street }}<br />
              {{ order.address.city }}, {{ order.address.state }} {{ order.address.postalCode }}
            </div>
          </div>
          <div>
            <div style="font-size:12px; color:var(--text-dim); text-transform:uppercase;">Delivery &amp; Payment</div>
            <div style="font-size:14px; margin-top:4px;">
              Shipping: <strong>{{ order.shippingMethod }}</strong><br />
              Payment: <strong>{{ order.paymentMethod }}</strong><br />
              Total Paid: <strong>\${{ order.billing.total }}</strong>
            </div>
          </div>
        </div>

        <h3 style="font-size: 15px; margin-bottom: 10px;">Items Ordered</h3>
        <div style="border: 1px solid var(--border); border-radius: 12px; padding: 14px; margin-bottom: 24px;">
          <for of="order.items" as="item">
            <div style="display:flex; justify-content:space-between; padding:6px 0; font-size:14px;">
              <span>{{ item.qty }}× {{ item.name }} ({{ item.color }})</span>
              <strong>\${{ item.price * item.qty }}</strong>
            </div>
          </for>
        </div>

        <div style="display:flex; gap:12px; flex-wrap:wrap;">
          <a href="#/category" class="btn btn-primary">Continue Shopping</a>
          <a href="#/orders" class="btn btn-outline">View Order History</a>
        </div>
      </div>
    </else>
    </if>
  </div>
`;

export const ordersHistoryTemplate = `
  <div class="container">
    <div class="page-header">
      <h1>Order History</h1>
      <p>Past orders stored in <code>nova-state-watch</code></p>
    </div>

    <if cond="len(orders) === 0">
      <div class="empty-state">
        <h3>No orders placed yet</h3>
        <p>Complete a checkout to see your order receipt here.</p>
        <a href="#/category" class="btn btn-primary">Shop Products</a>
      </div>
    <else>
      <div style="display:flex; flex-direction:column; gap:16px;">
        <for of="orders" as="ord">
          <div class="panel">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
              <div>
                <strong>Order #{{ ord.id }}</strong>
                <span style="color:var(--text-muted); font-size:13px; margin-left:10px;">{{ ord.createdAt }}</span>
              </div>
              <div style="display:flex; align-items:center; gap:12px;">
                <span class="stock-badge stock-ok">Confirmed</span>
                <strong>\${{ ord.billing.total }}</strong>
                <a href="#/order-success/{{ ord.id }}" class="btn btn-sm btn-outline">View Receipt</a>
              </div>
            </div>
            <div style="font-size:13px; color:var(--text-muted);">
              {{ ord.billing.itemCount }} item(s) · Ship to {{ ord.address.street }}, {{ ord.address.city }}
            </div>
          </div>
        </for>
      </div>
    </else>
    </if>
  </div>
`;
