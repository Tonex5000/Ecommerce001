import { state, currencyRates } from "./state.js";
import { $, money, toast } from "./dom.js";

function saveCart() {
  try {
    localStorage.setItem("rkh-cart", JSON.stringify(state.cart));
  } catch (error) {
    console.warn("Could not save cart locally:", error);
  }
}

export function cartCount() {
  const count = Object.values(state.cart).reduce((total, quantity) => total + quantity, 0);
  $("cb").textContent = count;
  $("cb2").textContent = count;
  return count;
}

export function renderCart() {
  let total = 0;
  let markup = "";

  Object.entries(state.cart).forEach(([id, quantity]) => {
    const book = state.products.find((item) => String(item.id) === String(id));
    if (!book) return;

    total += book.p * quantity;
    markup += `<div class="row">
      <div class="t"><b>${book.t.replace("Sample Title: ", "")}</b><br>
      ${money(book.p, state.currency, currencyRates)}</div>
      <div class="q"><button data-m="${id}" aria-label="Decrease quantity">−</button>
      ${quantity}<button data-p="${id}" aria-label="Increase quantity">+</button></div>
    </div>`;
  });

  $("items").innerHTML = markup || '<p style="color:var(--mute)">Your cart is empty.</p>';
  $("tot").textContent = money(total, state.currency, currencyRates);
  cartCount();
  saveCart();
}

export function openCart() {
  $("drawer").classList.add("on");
  renderCart();
}

export function bindCartEvents() {
  $("cartbtn").addEventListener("click", openCart);
  $("cartfab").addEventListener("click", openCart);
  $("cx").addEventListener("click", () => $("drawer").classList.remove("on"));

  document.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    if (button.dataset.id) {
      const id = button.dataset.id;
      state.cart[id] = (state.cart[id] || 0) + 1;
      renderCart();
      toast("Added to cart");
    }
    if (button.dataset.p) {
      const id = button.dataset.p;
      state.cart[id] = (state.cart[id] || 0) + 1;
      renderCart();
    }
    if (button.dataset.m) {
      const id = button.dataset.m;
      state.cart[id] -= 1;
      if (state.cart[id] <= 0) delete state.cart[id];
      renderCart();
    }
  });

  $("co").addEventListener("click", () => {
    toast(cartCount()
      ? "Demo store: connect a payment gateway (Paystack/Flutterwave)"
      : "Cart is empty");
  });
}
