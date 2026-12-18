export const $ = (id) => document.getElementById(id);

export function toast(message) {
  const element = $("toast");
  element.textContent = message;
  element.classList.add("on");
  window.setTimeout(() => element.classList.remove("on"), 1400);
}

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

export function money(amount, currency, rates) {
  const [rate, symbol] = rates[currency];
  return symbol + (currency === "NGN"
    ? Math.round(amount).toLocaleString("en-NG")
    : (amount * rate).toFixed(2));
}
