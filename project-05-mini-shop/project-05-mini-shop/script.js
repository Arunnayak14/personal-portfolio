"use strict";

/* ---------- Config ---------- */
const CURRENCY = "USD";
const DELIVERY_FEE = 400;          // cents
const FREE_DELIVERY_FROM = 2500;   // cents
const MAX_QTY = 10;
const STORAGE_KEY = "earlyloaf:cart";

const formatter = new Intl.NumberFormat("en-US", { style: "currency", currency: CURRENCY });
const money = (cents) => formatter.format(cents / 100);

/* ---------- State ---------- */
let cart = loadCart();          // { productId: quantity }
let activeCategory = "All";

/* ---------- Helpers ---------- */
const $ = (id) => document.getElementById(id);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(className, text, attrs = {}) {
  const b = el("button", className, text);
  b.type = "button";
  for (const [key, value] of Object.entries(attrs)) b.setAttribute(key, value);
  return b;
}

/* Load the saved cart, keeping only real products and sensible quantities. */
function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    const clean = {};
    for (const p of PRODUCTS) {
      const qty = Number(saved[p.id]);
      if (Number.isInteger(qty) && qty > 0) clean[p.id] = Math.min(qty, MAX_QTY);
    }
    return clean;
  } catch {
    return {};
  }
}

function saveCart() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch { /* storage unavailable */ }
}

/* ---------- Cart logic ---------- */
function setQty(id, qty) {
  if (qty <= 0) delete cart[id];
  else cart[id] = Math.min(qty, MAX_QTY);
  saveCart();
  renderCart();
}

const addToCart = (id) => setQty(id, (cart[id] || 0) + 1);

function getLines() {
  return PRODUCTS
    .filter((p) => cart[p.id])
    .map((p) => ({ product: p, qty: cart[p.id], total: p.price * cart[p.id] }));
}

function getTotals(lines) {
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const subtotal = lines.reduce((sum, l) => sum + l.total, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  return { count, subtotal, delivery, total: subtotal + delivery };
}

/* ---------- Rendering: catalog ---------- */
function renderFilters() {
  const names = ["All", ...new Set(PRODUCTS.map((p) => p.category))];
  $("filters").replaceChildren(...names.map((name) => {
    const chip = button("chip", name, { "aria-pressed": String(name === activeCategory) });
    chip.dataset.category = name;
    return chip;
  }));
}

function renderProducts() {
  const items = PRODUCTS.filter((p) => activeCategory === "All" || p.category === activeCategory);
  $("products").replaceChildren(...items.map((p) => {
    const icon = el("span", "", p.emoji);
    icon.setAttribute("role", "img");
    icon.setAttribute("aria-label", p.name);
    const art = el("div", "art");
    art.style.backgroundColor = p.color;
    art.append(icon);

    const add = button("btn", "Add to cart", { "aria-label": `Add ${p.name} to cart` });
    add.dataset.id = p.id;
    const foot = el("div", "foot");
    foot.append(el("span", "price", money(p.price)), add);

    const body = el("div", "body");
    body.append(el("h3", "", p.name), el("p", "desc", p.description), foot);

    const card = el("article", "product");
    card.append(art, body);
    return card;
  }));
}

/* ---------- Rendering: cart ---------- */
function renderTotals(container, t) {
  const row = (label, value, className) => {
    const wrap = el("div", className);
    wrap.append(el("dt", "", label), el("dd", "", value));
    return wrap;
  };
  const delivery = t.subtotal === 0 ? "—" : t.delivery ? money(t.delivery) : "Free";
  container.replaceChildren(
    row("Subtotal", money(t.subtotal)),
    row("Delivery", delivery),
    row("Total", money(t.total), "grand"),
  );
}

function cartRow({ product: p, qty, total }) {
  const control = (label, text, action, disabled = false) => {
    const b = button("step", text, { "aria-label": label });
    b.dataset.id = p.id;
    b.dataset.action = action;
    b.disabled = disabled;
    return b;
  };

  const top = el("div", "line-top");
  top.append(el("span", "line-name", `${p.emoji} ${p.name}`), el("span", "line-total", money(total)));

  const stepper = el("div", "stepper");
  stepper.append(
    control(`Remove one ${p.name}`, "−", "dec"),
    el("span", "qty", String(qty)),
    control(`Add one ${p.name}`, "+", "inc", qty >= MAX_QTY),
  );

  const remove = button("link", "Remove", { "aria-label": `Remove ${p.name} from cart` });
  remove.dataset.id = p.id;
  remove.dataset.action = "remove";

  const bottom = el("div", "line-bottom");
  bottom.append(stepper, remove);

  const li = el("li", "line");
  li.append(top, bottom);
  return li;
}

function renderCart() {
  const lines = getLines();
  const t = getTotals(lines);
  const label = `${t.count} ${t.count === 1 ? "item" : "items"}`;

  $("header-count").textContent = String(t.count);
  $("cart-count").textContent = label;
  $("cart-empty").hidden = lines.length > 0;
  $("cart-items").replaceChildren(...lines.map(cartRow));
  renderTotals($("cart-totals"), t);

  const gap = FREE_DELIVERY_FROM - t.subtotal;
  $("delivery-hint").textContent = t.count && gap > 0 ? `Add ${money(gap)} more for free delivery.` : "";
  $("checkout-btn").disabled = t.count === 0;
}

/* ---------- Checkout modal (native <dialog>) ---------- */
const dialog = $("checkout");

function openCheckout() {
  const lines = getLines();
  if (!lines.length) return;

  $("review").hidden = false;
  $("confirmed").hidden = true;
  dialog.setAttribute("aria-labelledby", "checkout-title");

  $("review-lines").replaceChildren(...lines.map(({ product: p, qty, total }) => {
    const li = el("li");
    li.append(el("span", "", `${qty} × ${p.name}`), el("span", "", money(total)));
    return li;
  }));
  renderTotals($("review-totals"), getTotals(lines));
  dialog.showModal();
}

function placeOrder() {
  const t = getTotals(getLines());
  const orderNo = Math.floor(1000 + Math.random() * 9000);
  const items = `${t.count} ${t.count === 1 ? "item" : "items"}`;
  $("confirm-message").textContent =
    `Order #${orderNo}: ${items}, ${money(t.total)}. This is a demo store, so nothing was charged or shipped.`;

  cart = {};
  saveCart();
  renderCart();

  $("review").hidden = true;
  $("confirmed").hidden = false;
  dialog.setAttribute("aria-labelledby", "confirm-title");
  $("done-btn").focus();
}

/* ---------- Events (delegated, so re-rendering never loses listeners) ---------- */
$("filters").addEventListener("click", (event) => {
  const chip = event.target.closest("button[data-category]");
  if (!chip) return;
  activeCategory = chip.dataset.category;
  for (const c of $("filters").children) c.setAttribute("aria-pressed", String(c === chip));
  renderProducts();
});

$("products").addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-id]");
  if (!btn) return;
  addToCart(btn.dataset.id);
  btn.textContent = "Added ✓";
  setTimeout(() => { btn.textContent = "Add to cart"; }, 900);
});

$("cart-items").addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-action]");
  if (!btn) return;
  const { id, action } = btn.dataset;
  const qty = cart[id] || 0;
  if (action === "inc") setQty(id, qty + 1);
  if (action === "dec") setQty(id, qty - 1);
  if (action === "remove") setQty(id, 0);
  // The list was rebuilt, so put keyboard focus back on the same control.
  $("cart-items").querySelector(`[data-id="${id}"][data-action="${action}"]`)?.focus();
});

$("checkout-btn").addEventListener("click", openCheckout);
$("back-btn").addEventListener("click", () => dialog.close());
$("done-btn").addEventListener("click", () => dialog.close());
$("place-btn").addEventListener("click", placeOrder);
dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });

/* ---------- Start ---------- */
renderFilters();
renderProducts();
renderCart();
