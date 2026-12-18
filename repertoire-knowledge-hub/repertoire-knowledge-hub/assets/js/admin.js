import { state } from "./state.js";
import { supabase } from "./supabase.js";
import { $, toast, escapeHtml, money } from "./dom.js";
import { refreshCatalog } from "./catalog.js";
import { renderCart } from "./cart.js";

const COVER = { width: 600, height: 800, maxKB: 300 };

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = URL.createObjectURL(file);
  });
}

async function optimizeCover(file) {
  const image = await loadImage(file);

  for (let scale = 1; scale > 0.35; scale -= 0.1) {
    const width = Math.round(COVER.width * scale);
    const height = Math.round(COVER.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    const ratio = Math.max(width / image.width, height / image.height);
    const drawWidth = image.width * ratio;
    const drawHeight = image.height * ratio;

    context.fillStyle = "#fff";
    context.fillRect(0, 0, width, height);
    context.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);

    for (let quality = 0.9; quality >= 0.4; quality -= 0.1) {
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
      if (blob && blob.size <= COVER.maxKB * 1024) {
        return { blob, width, height, quality: Math.round(quality * 100) };
      }
    }
  }
  return null;
}


function renderAdminBooks() {
  const list = $("alist");
  list.textContent = "";

  if (!state.databaseProducts.length) {
    list.textContent = "No books uploaded yet. The store shows sample books until you add one.";
    return;
  }

  state.databaseProducts.forEach((book) => {
    const row = document.createElement("div");
    row.className = "ar";

    const image = document.createElement("img");
    image.src = book.img;
    image.alt = book.t;

    const details = document.createElement("div");
    details.textContent = `${book.raw.name} — ${money(book.p, state.currency, {
      NGN: [1, "₦"], USD: [0.00065, "$"], GBP: [0.00051, "£"]
    })}`;

    const remove = document.createElement("button");
    remove.textContent = "Delete";

    remove.addEventListener("click", async () => {
      if (!window.confirm("Delete this book?")) return;

      try {
        // First, delete the book record.
        const { error } = await supabase
          .from("products")
          .delete()
          .eq("id", book.id);

        if (error) throw error;

        // Then, remove its cover image from Storage.
        if (book.raw.image_path) {
          const { error: imageError } = await supabase
            .storage
            .from("book-covers")
            .remove([book.raw.image_path]);

          if (imageError) {
            console.error("Cover deletion failed:", imageError.message);
          }
        }

        toast("Book deleted successfully");
        await loadSupabaseProducts();

      } catch (error) {
        console.error("Delete failed:", error);
        toast(`Delete failed: ${error.message}`);
      }
    });

    row.append(image, details, remove);
    list.appendChild(row);
  });
}


function updateAdminRoute() {
  const isAdminRoute = location.hash === "#admin";
  $("admin").classList.toggle("on", isAdminRoute);

  if (!isAdminRoute) return;

  $("aform").style.display = state.isAdmin ? "block" : "none";
  $("loginBox").style.display = state.isAdmin ? "none" : "block";
  $("anote").textContent = state.isAdmin
    ? `Images are auto-cropped to ${COVER.width}×${COVER.height} and compressed to under ${COVER.maxKB} KB before upload.`
    : "Admin access only. Sign in as the store owner or an editor to manage books.";
  renderAdminBooks();
}


async function loadSupabaseProducts() {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Could not load books:", error.message);
    toast("Could not load books from the database");
    return;
  }

  state.databaseProducts = data.map((book) => ({
    id: book.id,
    raw: book,
    t: escapeHtml(book.name),
    a: escapeHtml(book.author || ""),
    c: escapeHtml(book.category || "Books"),
    p: Number(book.price) || 0,
    img: book.image_url || "",
    created: new Date(book.created_at).getTime()
  }));

  state.products = state.databaseProducts;

  if (
    state.category !== "All" &&
    !state.products.some((book) => book.c === state.category)
  ) {
    state.category = "All";
  }

  refreshCatalog();
  renderCart();
  renderAdminBooks();
}


async function initializeSupabaseAuth() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    console.error("Could not check login:", error.message);
    return;
  }

  state.isAdmin = !!data.session?.user;
  await loadSupabaseProducts();
  updateAdminRoute();

  supabase.auth.onAuthStateChange((_event, session) => {
    state.isAdmin = !!session?.user;
    updateAdminRoute();
  });
}

export function bindAdminEvents() {

  $("adminLogin").addEventListener("click", async function () {
    const email = $("adminEmail").value.trim();
    const password = $("adminPassword").value;

    if (!email || !password) {
      $("loginMessage").textContent = "Enter your email and password.";
      return;
    }

    this.disabled = true;
    this.textContent = "Signing in...";

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      $("loginMessage").textContent = error.message;
    } else {
      $("loginMessage").textContent = "Login successful.";
      $("adminPassword").value = "";
    }

    this.disabled = false;
    this.textContent = "Sign in";
  });

  $("aback").addEventListener("click", (event) => {
    event.preventDefault();
    location.hash = "";
  });
  window.addEventListener("hashchange", updateAdminRoute);

  $("af").addEventListener("change", async function () {
    state.optimizedCover = null;
    const file = this.files[0];
    if (!file) return;

    $("pv").style.display = "flex";
    $("pvi").textContent = "Optimising…";

    try {
      const result = await optimizeCover(file);
      if (!result) {
        $("pvi").textContent = "Could not reduce this image enough. Try another.";
        return;
      }

      state.optimizedCover = result;
      $("pvimg").src = URL.createObjectURL(result.blob);
      $("pvi").textContent =
        `Original ${Math.round(file.size / 1024)} KB → ${Math.round(result.blob.size / 1024)} KB ` +
        `(${result.width}×${result.height}, quality ${result.quality}%). ` +
        `Accepted size: cover ${COVER.width}×${COVER.height}, max ${COVER.maxKB} KB.`;
    } catch {
      $("pvi").textContent = "That file is not a readable image.";
    }
  });

  $("asave").addEventListener("click", async function () {
  const title = $("an").value.trim();
  const author = $("aa").value.trim();
  const category = $("ac").value.trim() || "Books";
  const price = Number($("ap").value);

  if (!title || !(price > 0) || !state.optimizedCover) {
    toast("Add a title, valid price and cover image");
    return;
  }

  this.disabled = true;
  this.textContent = "Uploading...";

  let uploadedPath = null;

  try {
    // 1. Create a unique filename for the cover.
    uploadedPath = `${crypto.randomUUID()}.jpg`;

    // 2. Upload the image to Supabase Storage.
    const { error: uploadError } = await supabase
      .storage
      .from("book-covers")
      .upload(uploadedPath, state.optimizedCover.blob, {
        contentType: "image/jpeg",
        upsert: false
      });

    if (uploadError) throw uploadError;

    // 3. Get the public URL of the uploaded cover.
    const { data: imageData } = supabase
      .storage
      .from("book-covers")
      .getPublicUrl(uploadedPath);

    const imageUrl = imageData.publicUrl;

    // 4. Save the book details in the products table.
    const { error: insertError } = await supabase
      .from("products")
      .insert({
        name: title,
        author,
        category,
        price,
        image_url: imageUrl,
        image_path: uploadedPath
      });

    if (insertError) throw insertError;

    // 5. Clear the form.
    ["an", "aa", "ac", "ap", "af"].forEach((id) => {
      $(id).value = "";
    });

    $("pv").style.display = "none";
    state.optimizedCover = null;

    toast("Book added successfully");

    // 6. Reload the catalogue.
    await loadSupabaseProducts();

  } catch (error) {
    console.error("Upload failed:", error);

    // Remove the uploaded image if saving the book failed.
    if (uploadedPath) {
      await supabase.storage
        .from("book-covers")
        .remove([uploadedPath]);
    }

    toast(`Upload failed: ${error.message || "Please try again"}`);

  } finally {
    this.disabled = false;
    this.textContent = "Upload & save";
  }
  });

  initializeSupabaseAuth();
}
