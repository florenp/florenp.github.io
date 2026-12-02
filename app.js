const state = { config:null, category:null, quantities:{} };

function formatPrice(value) {
  const locale = state.config?.locale || "fr-FR";
  const currency = state.config?.currency || "EUR";
  return new Intl.NumberFormat(locale, { style:"currency", currency }).format(value);
}

function renderTabs() {
  const tabs = document.getElementById("tabs");
  tabs.innerHTML = "";
  state.config.categories.forEach(category => {
    const button = document.createElement("button");
    button.className = "tab" + (category.id === state.category ? " active" : "");
    button.textContent = `${category.emoji ? category.emoji + " " : ""}${category.name}`;
    button.onclick = () => { state.category = category.id; renderTabs(); renderItems(); };
    tabs.appendChild(button);
  });
}

function renderItems() {
  const category = state.config.categories.find(c => c.id === state.category);
  const grid = document.getElementById("items");
  grid.innerHTML = "";
  if (!category) return;
  category.items.forEach(item => {
    const card = document.createElement("article");
    const quantity = state.quantities[item.id] || 0;
    card.className = "item" + (quantity > 0 ? " selected" : "");
    card.dataset.itemId = item.id;
    card.innerHTML = `<div class="item-name"></div><div class="item-bottom"><span class="price"></span><div class="item-actions"><button class="remove hidden" aria-label="Retirer">−</button><span class="item-quantity"></span><button class="add" aria-label="Ajouter">+</button></div></div>`;
    card.querySelector(".item-name").textContent = item.name;
    card.querySelector(".price").textContent = formatPrice(item.price);
    card.querySelector(".item-quantity").textContent = quantity > 0 ? quantity : "";
    card.querySelector(".remove").classList.toggle("hidden", quantity === 0);
    card.querySelector(".remove").onclick = () => {
      state.quantities[item.id] = Math.max(0, (state.quantities[item.id] || 0) - 1);
      updateCart();
    };
    card.querySelector(".add").onclick = () => {
      state.quantities[item.id] = (state.quantities[item.id] || 0) + 1;
      updateCart();
    };
    grid.appendChild(card);
  });
}

function allItems() {
  return state.config.categories.flatMap(category => category.items);
}

function updateItemQuantities() {
  document.querySelectorAll(".item").forEach(card => {
    const quantity = state.quantities[card.dataset.itemId] || 0;
    card.querySelector(".item-quantity").textContent = quantity > 0 ? quantity : "";
    card.querySelector(".remove").classList.toggle("hidden", quantity === 0);
    card.classList.toggle("selected", quantity > 0);
  });
}

function updateCart() {
  let count = 0;
  let total = 0;
  allItems().forEach(item => {
    const quantity = state.quantities[item.id] || 0;
    count += quantity;
    total += item.price * quantity;
  });
  document.getElementById("cart-count").textContent = `${count} article${count > 1 ? "s" : ""}`;
  document.getElementById("cart-total").textContent = formatPrice(total);
  document.getElementById("dialog-total").textContent = formatPrice(total);
  updateItemQuantities();
  renderCartList();
}

function renderCartList() {
  const list = document.getElementById("cart-list");
  list.innerHTML = "";
  const selected = allItems().filter(item => state.quantities[item.id] > 0);
  if (!selected.length) {
    list.innerHTML = `<div class="empty">Aucun article sélectionné</div>`;
    return;
  }
  selected.forEach(item => {
    const quantity = state.quantities[item.id];
    const row = document.createElement("div");
    row.className = "cart-row";
    row.innerHTML = `<div><strong></strong><br><small></small></div><div class="qty"><button aria-label="Retirer">−</button><strong></strong><button aria-label="Ajouter">+</button></div><strong></strong>`;
    row.querySelector("strong").textContent = item.name;
    row.querySelector("small").textContent = formatPrice(item.price);
    const buttons = row.querySelectorAll(".qty button");
    const qtyText = row.querySelector(".qty strong");
    qtyText.textContent = quantity;
    buttons[0].onclick = () => { state.quantities[item.id] = Math.max(0, quantity - 1); updateCart(); };
    buttons[1].onclick = () => { state.quantities[item.id] = quantity + 1; updateCart(); };
    row.lastElementChild.textContent = formatPrice(item.price * quantity);
    list.appendChild(row);
  });
}

async function init() {
  try {
    const response = await fetch("./config.json", { cache:"no-store" });
    if (!response.ok) throw new Error(`Impossible de charger config.json (${response.status})`);
    state.config = await response.json();
    document.title = state.config.pageTitle || "Prise de commande";
    state.category = state.config.categories?.[0]?.id;
    renderTabs();
    renderItems();
    updateCart();
  } catch (error) {
    document.getElementById("items").innerHTML = `<div class="error">${error.message}<br>Complétez puis publiez le fichier <strong>config.json</strong>.</div>`;
  }
}

document.getElementById("open-cart").onclick = () => document.getElementById("cart-dialog").showModal();
document.getElementById("close-cart").onclick = () => document.getElementById("cart-dialog").close();
document.getElementById("reset").onclick = () => {
  if (Object.values(state.quantities).some(quantity => quantity > 0) && !confirm("Réinitialiser la commande ?")) return;
  state.quantities = {};
  updateCart();
};

init();
