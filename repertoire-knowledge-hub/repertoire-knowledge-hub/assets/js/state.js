import { sampleProducts, currencyRates } from "../../data/products.js";

export const state = {
  products: [],
  sampleProducts: sampleProducts.slice(),
  cart: {},
  currency: "NGN",
  category: "All",
  databaseProducts: [],
  database: null,
  assets: null,
  isAdmin: false,
  optimizedCover: null
};

try {
  state.cart = JSON.parse(localStorage.getItem("rkh-cart") || "{}");
} catch {
  state.cart = {};
}

export { currencyRates };
