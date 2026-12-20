const products = [
  { id: 1, name: "AURAL / 01", type: "Headphone espacial", category: "audio", price: 1299, image: "assets/headphone.svg" },
  { id: 2, name: "RING / N2", type: "Smart ring titanium", category: "wear", price: 899, image: "assets/ring.svg" },
  { id: 3, name: "VOID / 04", type: "Alto-falante portátil", category: "audio", price: 749, image: "assets/speaker.svg" },
  { id: 4, name: "FRAME / 03", type: "Óculos inteligentes", category: "tech", price: 1899, image: "assets/glasses.svg" }
];

const grid = document.getElementById("productGrid");
const cart = [];

function formatPrice(value) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(value);
}

function renderProducts(filter = "all", search = "") {
  const visible = products.filter((product) =>
    (filter === "all" || product.category === filter) &&
    `${product.name} ${product.type}`.toLowerCase().includes(search.toLowerCase())
  );
  grid.innerHTML = visible.map((product, index) => `
    <article class="product-card">
      <div class="product-image">
        <span class="product-number">0${index + 1}</span>
        <img src="${product.image}" alt="${product.name} — ${product.type}" />
        <button class="quick-add" data-id="${product.id}" aria-label="Adicionar ${product.name} ao carrinho">+</button>
      </div>
      <div class="product-meta">
        <div><h3>${product.name}</h3><p>${product.type}</p></div>
        <strong>${formatPrice(product.price)}</strong>
      </div>
    </article>
  `).join("");
}

function renderCart() {
  const items = document.getElementById("cartItems");
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById("cartCount").textContent = count;
  document.getElementById("drawerCount").textContent = `(${count})`;
  document.getElementById("cartTotal").textContent = formatPrice(cart.reduce((sum, item) => sum + item.price * item.quantity, 0));
  if (!cart.length) {
    items.innerHTML = `<div class="cart-empty">Seu carrinho está vazio</div>`;
    return;
  }
  items.innerHTML = cart.map((item) => `
    <div class="cart-item" data-id="${item.id}">
      <img src="${item.image}" alt="" />
      <div><h3>${item.name}</h3><p>${formatPrice(item.price)}</p><div class="qty"><button data-action="minus">−</button><span>${item.quantity}</span><button data-action="plus">+</button></div></div>
      <button class="remove-item" data-action="remove" aria-label="Remover">×</button>
    </div>
  `).join("");
}

function openCart() {
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("cartDrawer").setAttribute("aria-hidden", "false");
  document.getElementById("overlay").classList.add("open");
}
function closeCart() {
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("cartDrawer").setAttribute("aria-hidden", "true");
  document.getElementById("overlay").classList.remove("open");
}

renderProducts();
renderCart();

grid.addEventListener("click", (event) => {
  const button = event.target.closest(".quick-add");
  if (!button) return;
  const product = products.find((item) => item.id === Number(button.dataset.id));
  const existing = cart.find((item) => item.id === product.id);
  existing ? existing.quantity++ : cart.push({ ...product, quantity: 1 });
  renderCart();
  openCart();
  const toast = document.getElementById("toast");
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1800);
});

document.querySelectorAll(".filter").forEach((button) => button.addEventListener("click", () => {
  document.querySelectorAll(".filter").forEach((item) => item.classList.remove("active"));
  button.classList.add("active");
  renderProducts(button.dataset.filter, document.getElementById("searchInput").value);
}));

document.querySelector(".cart-button").addEventListener("click", openCart);
document.querySelector(".cart-close").addEventListener("click", closeCart);
document.getElementById("overlay").addEventListener("click", closeCart);

document.getElementById("cartItems").addEventListener("click", (event) => {
  const action = event.target.dataset.action;
  if (!action) return;
  const row = event.target.closest(".cart-item");
  const item = cart.find((entry) => entry.id === Number(row.dataset.id));
  if (action === "plus") item.quantity++;
  if (action === "minus") item.quantity--;
  if (action === "remove" || item.quantity <= 0) cart.splice(cart.indexOf(item), 1);
  renderCart();
});

const searchPanel = document.getElementById("searchPanel");
const searchInput = document.getElementById("searchInput");
document.querySelector(".search-toggle").addEventListener("click", () => {
  searchPanel.classList.add("open");
  searchInput.focus();
});
document.querySelector(".search-close").addEventListener("click", () => searchPanel.classList.remove("open"));
searchInput.addEventListener("input", () => {
  const active = document.querySelector(".filter.active").dataset.filter;
  renderProducts(active, searchInput.value);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") { searchPanel.classList.remove("open"); closeCart(); }
});

document.getElementById("newsletterForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector("button");
  button.textContent = "✓";
  form.querySelector("input").value = "";
});
