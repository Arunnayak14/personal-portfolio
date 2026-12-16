# Project 05: Early Loaf, a mini e-commerce shop

A small bakery shop with a product catalog, a live shopping cart, and a checkout preview modal. It uses plain HTML, CSS, and JavaScript, with no frameworks and no build step.

## Folder structure

```
project-05-mini-shop/
├── index.html    page structure, cart panel, checkout <dialog>
├── products.js   the product data (an array of JS objects)
├── script.js     state, cart logic, rendering, events
├── style.css     layout, components, responsive rules
└── README.md
```

## Run it

Open `index.html` in a browser. The page loads a Google Font and falls back to system fonts when offline.

## Where each requirement lives

- **Dynamic item rendering from JS objects**: `products.js` holds the catalog. `renderProducts()` in `script.js` builds one card per object with `createElement`. Add or edit an object and the page updates.
- **Cart addition, item count, and total price**: the cart is an object of `{ productId: quantity }`. `getLines()` and `getTotals()` compute line totals, item count, subtotal, delivery, and total. `renderCart()` redraws the cart and the header badge after every change. Prices are stored in cents to avoid floating-point rounding errors.
- **Modal checkout preview**: the Checkout button calls `openCheckout()`, which fills a native `<dialog>` and opens it with `showModal()`. You get Escape to close, focus trapping, and a backdrop for free. "Place order" shows a confirmation and empties the cart.

## Extras

- Category filter chips generated from the data.
- Quantity stepper (max 10 per item), remove button, and an empty-cart message.
- Flat delivery fee with free delivery over $25, plus a "spend $X more" hint.
- Cart saved in `localStorage` and validated on load, so it survives a refresh.
- Keyboard and screen reader support: labelled controls, live item count, focus restored after cart updates.

## How the code is organized

1. **Data** (`products.js`): what is for sale.
2. **State** (`cart`, `activeCategory`): the only things that change.
3. **Logic** (`setQty`, `getLines`, `getTotals`): pure calculations.
4. **Rendering** (`render*` functions): turn state into DOM.
5. **Events**: delegated listeners that update state, then re-render.

## Test checklist

- Add the same item three times and check the quantity and line total.
- Add items until the subtotal passes $25 and watch delivery become Free.
- Remove items with `−`, with Remove, and at the 10-item limit.
- Filter by category, then add items from the filtered view.
- Open Checkout with an empty cart (the button is disabled), then with items. Close with Escape, the backdrop, and Back to cart.
- Place an order, then refresh the page to confirm the cart is empty.

## Ideas to extend it

- Sort by price, or add a search box.
- A promo code field that changes the total.
- Quantity-based discounts.
- Load products from a JSON file with `fetch`, reusing your Project 04 skills.
- Deploy it free on GitHub Pages or Netlify and add a screenshot to this README for your portfolio.
