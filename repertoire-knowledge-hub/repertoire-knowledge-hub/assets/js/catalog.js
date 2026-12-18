
import { state, currencyRates } from "./state.js";
import { $, money } from "./dom.js";

// Pagination settings
const booksPerPage = 12;
let currentPage = 1;
let previousFilter = "";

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

// Create the pagination buttons
function renderPagination(totalPages) {
  const pagination = $("pagination");

  if (totalPages <= 1) {
    pagination.innerHTML = "";
    return;
  }

  let pages = [];

  if (totalPages <= 7) {
    pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  } else if (currentPage <= 4) {
    pages = [1, 2, 3, 4, 5, "...", totalPages];
  } else if (currentPage >= totalPages - 3) {
    pages = [1, "...", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  } else {
    pages = [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages];
  }

  pagination.innerHTML = `
    <button class="page-arrow" data-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""} aria-label="Previous page">
      &#8592;
    </button>

    <div class="page-numbers">
      ${pages.map((page) => page === "..."
        ? `<span class="page-dots">...</span>`
        : `<button class="page-number ${page === currentPage ? "active" : ""}" data-page="${page}" ${page === currentPage ? 'aria-current="page"' : ""}>${page}</button>`
      ).join("")}
    </div>

    <button class="page-arrow" data-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""} aria-label="Next page">
      &#8594;
    </button>
  `;

  pagination.querySelectorAll("button[data-page]").forEach((button) => {
    button.addEventListener("click", () => {
      const page = Number(button.dataset.page);

      if (page >= 1 && page <= totalPages && page !== currentPage) {
        currentPage = page;
        renderCatalog();
      }
    });
  });
}

export function renderCatalog() {
  const query = $("q").value.toLowerCase().trim();

  // Reset to page 1 when search or collection changes
  const filterKey = state.category + "|" + query;

  if (filterKey !== previousFilter) {
    currentPage = 1;
    previousFilter = filterKey;
  }

  const visibleBooks = state.products.filter((book) =>
    (state.category === "All" || book.c === state.category) &&
    (book.t + book.a).toLowerCase().includes(query)
  );

  const totalPages = Math.ceil(visibleBooks.length / booksPerPage);

  // Keep the current page within the available range
  currentPage = Math.min(currentPage, Math.max(totalPages, 1));

  // Select books for the current page
  const startIndex = (currentPage - 1) * booksPerPage;
  const currentBooks = visibleBooks.slice(
    startIndex,
    startIndex + booksPerPage
  );

  $("grid").innerHTML = currentBooks.length
    ? currentBooks.map((book) => `<article class="p">
        ${renderCover(book)}
        <h3>${book.t}</h3>
        <div class="price">${money(book.p, state.currency, currencyRates)}</div>
        <button class="add" data-id="${book.id}">Add to Cart</button>
      </article>`).join("")
    : '<div class="empty">Books Loading...</div>';

  renderPagination(totalPages);
}

export function refreshCatalog() {
  renderCollections();
  renderCatalog();
}
