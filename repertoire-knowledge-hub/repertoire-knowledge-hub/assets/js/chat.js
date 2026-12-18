import { $, money, toast } from "./dom.js";
import { state, currencyRates } from "./state.js";

function addMessage(message, isCustomer = false) {
  const element = document.createElement("div");
  element.className = "m" + (isCustomer ? " me" : "");
  element.textContent = message;
  $("msgs").appendChild(element);
  $("msgs").scrollTop = $("msgs").scrollHeight;
}

function sendMessage() {
  const input = $("ci");
  const value = input.value.trim();
  if (!value) return;

  addMessage(value, true);
  input.value = "";

  const normalized = value.toLowerCase();
  let reply = "Thanks! A team member will reply shortly. You can also tap Continue there for WhatsApp.";
  if (/price|cost|how much/.test(normalized)) {
    const cheapest = state.products.length ? Math.min(...state.products.map((book) => book.p)) : 0;
    reply = `Our books start from ${money(cheapest, state.currency, currencyRates)}. Browse the collections for details.`;
  } else if (/deliver|ship/.test(normalized)) {
    reply = "We deliver nationwide. Delivery fees are shown at checkout.";
  }

  window.setTimeout(() => addMessage(reply), 700);
}

export function bindChatEvents() {
  $("chx").addEventListener("click", () => $("chat").classList.remove("on"));
  $("cs").addEventListener("click", (event) => {
    event.preventDefault();
    sendMessage();
  });
  $("cf").addEventListener("submit", (event) => {
    event.preventDefault();
    sendMessage();
  });
  $("ci").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      sendMessage();
    }
  });
}
