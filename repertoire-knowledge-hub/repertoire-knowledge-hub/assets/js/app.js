import { state, currencyRates } from "./state.js";
import { $, toast } from "./dom.js";
import { refreshCatalog, renderCatalog } from "./catalog.js";
import { bindCartEvents, renderCart } from "./cart.js";
import { bindChatEvents } from "./chat.js";
import { bindAdminEvents } from "./admin.js";

function bindStoreEvents() {

  $("q").addEventListener("input", renderCatalog);

  $("coll").addEventListener("change", function () {
    state.category = this.value;
    renderCatalog();
  });

  $("cur").addEventListener("change", function () {
    if (!currencyRates[this.value]) {
      toast("That currency is not supported");
      return;
    }
    state.currency = this.value;
    renderCatalog();
    renderCart();
  });

  $("acc").addEventListener("click", () => toast("Account login coming soon"));
}

function startStore() {
  bindStoreEvents();
  bindCartEvents();
  bindChatEvents();
  bindAdminEvents();

  refreshCatalog();
  renderCart();
}

document.addEventListener("DOMContentLoaded", startStore);
