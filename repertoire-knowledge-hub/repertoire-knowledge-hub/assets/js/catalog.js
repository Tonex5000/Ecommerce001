import { state, currencyRates } from "./state.js";
import { $, money } from "./dom.js";

export function renderCollections() {
  const collections = ["All"];
  state.products.forEach((book) => {
    if (!collections.includes(book.c)) collections.push(book.c);
  });

  $("coll").innerHTML = collections.map((collection) =>
    `<option value="${collection}">${collection === "All" ? "Browse Collections" : collection}</option>`
  ).join("");
  $("coll").value = state.category;
}

export function renderCover(book) {
  if (book.img) {
    return `<img class="cover" src="${book.img}" alt="${book.t}" style="width:100%;object-fit:cover;padding:0">`;
  }
  return `<div class="cover" style="background:linear-gradient(145deg,#76b900,#a8e61d)">
    <span>${book.c}</span><b>${book.t.replace("Sample Title: ", "")}</b><span>${book.a}</span>
  </div>`;
}

export function renderCatalog() {
  const query = $("q").value.toLowerCase();
  const visibleBooks = state.products.filter((book) =>
    (state.category === "All" || book.c === state.category) &&
    (book.t + book.a).toLowerCase().includes(query)
  );

  $("grid").innerHTML = visibleBooks.length
    ? visibleBooks.map((book) => `<article class="p">
        ${renderCover(book)}
        <h3>${book.t}</h3>
        <div class="price">${money(book.p, state.currency, currencyRates)}</div>
        <button class="add" data-id="${book.id}">Add to Cart</button>
      </article>`).join("")
    : '<div class="empty">Books Loading...</div>';
}

export function refreshCatalog() {
  renderCollections();
  renderCatalog();
}
