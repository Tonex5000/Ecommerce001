# Project structure and module links

```mermaid
flowchart TD
    A[index.html] --> CSS[assets/css/styles.css]
    A --> APP[assets/js/app.js]
    APP --> STATE[assets/js/state.js]
    APP --> CATALOG[assets/js/catalog.js]
    APP --> CART[assets/js/cart.js]
    APP --> CHAT[assets/js/chat.js]
    APP --> ADMIN[assets/js/admin.js]
    APP --> DOM[assets/js/dom.js]
    STATE --> DATA[data/products.js]
    CATALOG --> STATE
    CATALOG --> DOM
    CART --> STATE
    CART --> DOM
    CHAT --> STATE
    CHAT --> DOM
    ADMIN --> STATE
    ADMIN --> DOM
    ADMIN --> CATALOG
    ADMIN --> CART
```

All imports use relative paths, so moving the complete project folder does not break the internal links.
