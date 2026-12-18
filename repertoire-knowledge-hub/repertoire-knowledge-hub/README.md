# Repertoire Knowledge Hub

A refactored, folder-based version of the supplied single-file bookstore website.

## Folder structure

```text
repertoire-knowledge-hub/
├── index.html
├── README.md
├── data/
│   └── products.js
├── assets/
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── app.js
│       ├── admin.js
│       ├── cart.js
│       ├── catalog.js
│       ├── chat.js
│       ├── dom.js
│       └── state.js
└── docs/
    └── PROJECT_STRUCTURE.md
```

## How the files are connected

- `index.html` loads `assets/js/app.js` and `assets/css/styles.css`.
- `app.js` starts the site and connects the store features.
- `state.js` owns shared products, cart, currency, and database state.
- `data/products.js` supplies the initial sample books and currency rates.
- `catalog.js` displays books, covers, search results, and collections.
- `cart.js` handles cart quantities, totals, and browser local storage.
- `chat.js` handles the in-page customer chat.
- `admin.js` handles admin access, image optimization, uploads, deletion, and database synchronization.
- `dom.js` contains shared DOM, currency-formatting, escaping, and toast helpers.

## Run locally

Because the JavaScript uses ES modules, open the project through a local web server rather than double-clicking `index.html`.

For example, from this folder run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Important setup notes

1. The sample catalogue is still present until real products are returned by the connected database.
2. Admin uploads and live database synchronization require the `window.claude` services used by the original file (`user`, `assets`, and `db`).
3. Checkout is still a demo placeholder. Connect and configure Paystack or Flutterwave before accepting payments.
4. Replace the placeholder WhatsApp number in `index.html` with the shop's real business number.
5. Account login is still a placeholder in the supplied source.
6. Currency conversion rates are the same fixed sample rates from the supplied source; use a trusted live FX source before relying on them for actual sales.
