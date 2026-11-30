"use strict";

const SHOP_INFO = {
  nameEn: "SRI RAM MUSHROOM CENTER",
  nameOr: "ଶ୍ରୀରାମ ଛତୁ ସେଣ୍ଟର୍",
  tagline: "Wholesale & Retail Fresh Mushrooms, Paneer & Frozen Veggies | Hotel & Event Bulk Orders Accepted",
  address: "Haridakhandi Road, Near Biswakarma Temple, Berhampur, Ganjam, Odisha",
  phones: ["7381487123", "8128614636"],
  whatsappNumber: "917381487123",
};

const WEIGHT_OPTIONS = [
  { label: "250g", kg: 0.25 },
  { label: "500g", kg: 0.5 },
  { label: "1kg", kg: 1 },
  { label: "2kg", kg: 2 },
  { label: "5kg", kg: 5 },
];

const PRODUCTS = [
  {
    id: "paddy-straw-mushroom",
    nameEn: "Paddy Straw Mushroom",
    nameOr: "ପାଳଛତୁ",
    pricePerKg: 240,
    tag: "Local Favorite",
    image: "images/paddy-straw-mushroom.svg",
  },
  {
    id: "button-mushroom",
    nameEn: "Button Mushroom",
    nameOr: "ବଟମ୍ ଛତୁ",
    pricePerKg: 200,
    tag: "Farm Fresh",
    image: "images/button-mushroom.svg",
  },
  {
    id: "fresh-paneer",
    nameEn: "Fresh Paneer",
    nameOr: "ପନିର",
    pricePerKg: 360,
    tag: "Pure Dairy",
    image: "images/fresh-paneer.svg",
  },
  {
    id: "sweet-corn",
    nameEn: "Sweet Corn",
    nameOr: "ସୁଇଟ୍ କର୍ଣ୍ଣ",
    pricePerKg: 160,
    tag: "Sweet & Tender",
    image: "images/sweet-corn.svg",
  },
  {
    id: "baby-corn",
    nameEn: "Baby Corn",
    nameOr: "ବେବି କର୍ଣ୍ଣ",
    pricePerKg: 220,
    tag: "Crisp Raw Pack",
    image: "images/baby-corn.svg",
  },
  {
    id: "green-peas",
    nameEn: "Green Peas / Matar",
    nameOr: "ଗ୍ରୀନ୍ ମଟର",
    pricePerKg: 140,
    tag: "Frozen Fresh",
    image: "images/green-peas.svg",
  },
];

// Selected weight index per product card (default: "1kg" at index 2)
const selectedWeights = new Map(PRODUCTS.map((p) => [p.id, "1kg"]));

// Cart entries: { key, productId, nameEn, nameOr, pricePerKg, weightLabel, weightKg, unitPrice, quantity }
let cart = [];
let lastCompletedOrder = null;
let toastTimer = null;

// DOM references
const productGrid = document.getElementById("productGrid");
const headerCartBtn = document.getElementById("headerCartBtn");
const headerCartBadge = document.getElementById("headerCartBadge");
const floatingCartBar = document.getElementById("floatingCartBar");
const floatingCartTrigger = document.getElementById("floatingCartTrigger");
const floatingItemCount = document.getElementById("floatingItemCount");
const floatingGrandTotal = document.getElementById("floatingGrandTotal");
const toastEl = document.getElementById("toast");

const checkoutModal = document.getElementById("checkoutModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const checkoutFormView = document.getElementById("checkoutFormView");
const checkoutSuccessView = document.getElementById("checkoutSuccessView");
const emptyCartState = document.getElementById("emptyCartState");
const cartContentWrapper = document.getElementById("cartContentWrapper");
const browseProductsBtn = document.getElementById("browseProductsBtn");
const clearCartBtn = document.getElementById("clearCartBtn");
const cartItemsList = document.getElementById("cartItemsList");
const modalGrandTotal = document.getElementById("modalGrandTotal");
const checkoutForm = document.getElementById("checkoutForm");
const checkoutError = document.getElementById("checkoutError");
const customerAddressInput = document.getElementById("customerAddress");
const addressReqStar = document.getElementById("addressReqStar");

const confirmOrderId = document.getElementById("confirmOrderId");
const confirmGrandTotal = document.getElementById("confirmGrandTotal");
const whatsappBillPreview = document.getElementById("whatsappBillPreview");
const whatsappConfirmLink = document.getElementById("whatsappConfirmLink");
const redownloadPdfBtn = document.getElementById("redownloadPdfBtn");
const newOrderBtn = document.getElementById("newOrderBtn");

const bulkQuickChips = document.getElementById("bulkQuickChips");
const bulkOrderForm = document.getElementById("bulkOrderForm");
const bulkItemsTextarea = document.getElementById("bulkItems");
const bulkFormError = document.getElementById("bulkFormError");
const bulkFormSuccess = document.getElementById("bulkFormSuccess");
const bulkWaFallbackLink = document.getElementById("bulkWaFallbackLink");

function formatINR(amount) {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

function getWeightOption(label) {
  return WEIGHT_OPTIONS.find((w) => w.label === label) || WEIGHT_OPTIONS[2];
}

function calculatePackPrice(pricePerKg, weightKg) {
  return Math.round(pricePerKg * weightKg);
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2400);
}

function renderCatalog() {
  productGrid.innerHTML = PRODUCTS.map((product) => {
    const activeWeightLabel = selectedWeights.get(product.id) || "1kg";
    const weightObj = getWeightOption(activeWeightLabel);
    const packPrice = calculatePackPrice(product.pricePerKg, weightObj.kg);

    const weightButtons = WEIGHT_OPTIONS.map((opt) => {
      const isActive = opt.label === activeWeightLabel;
      return `
        <button
          type="button"
          class="weight-btn ${isActive ? "active" : ""}"
          data-product-id="${product.id}"
          data-weight="${opt.label}"
          aria-pressed="${isActive}"
        >
          ${opt.label}
        </button>
      `;
    }).join("");

    return `
      <article class="product-card" data-product-card="${product.id}">
        <div class="product-media">
          <span class="product-tag">${product.tag}</span>
          <img src="${product.image}" alt="${product.nameEn} (${product.nameOr})" loading="lazy" />
          <span class="product-rate-badge">${formatINR(product.pricePerKg)}/kg</span>
        </div>
        <div class="product-body">
          <div class="product-names">
            <h3 class="product-english">${product.nameEn}</h3>
            <p class="product-odia" lang="or">${product.nameOr}</p>
          </div>

          <div class="weight-selector-wrap">
            <div class="weight-label-row">
              <span>Select Weight:</span>
              <span class="selected-price-preview" data-price-preview="${product.id}">
                ${activeWeightLabel} = ${formatINR(packPrice)}
              </span>
            </div>
            <div class="weight-options" role="group" aria-label="Weight options for ${product.nameEn}">
              ${weightButtons}
            </div>
          </div>

          <button
            type="button"
            class="add-to-cart-btn"
            data-add-cart="${product.id}"
          >
            <span>+ Add to Cart</span>
            <span data-btn-price="${product.id}">${formatINR(packPrice)}</span>
          </button>
        </div>
      </article>
    `;
  }).join("");
}

function handleCatalogClick(event) {
  const weightBtn = event.target.closest("[data-weight]");
  if (weightBtn) {
    const productId = weightBtn.dataset.productId;
    const weightLabel = weightBtn.dataset.weight;
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    selectedWeights.set(productId, weightLabel);
    const weightObj = getWeightOption(weightLabel);
    const packPrice = calculatePackPrice(product.pricePerKg, weightObj.kg);

    const card = weightBtn.closest("[data-product-card]");
    card.querySelectorAll("[data-weight]").forEach((btn) => {
      const active = btn.dataset.weight === weightLabel;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    card.querySelector(`[data-price-preview="${productId}"]`).textContent =
      `${weightLabel} = ${formatINR(packPrice)}`;
    card.querySelector(`[data-btn-price="${productId}"]`).textContent = formatINR(packPrice);
    return;
  }

  const addBtn = event.target.closest("[data-add-cart]");
  if (addBtn) {
    const productId = addBtn.dataset.addCart;
    addToCart(productId);
  }
}

function addToCart(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const weightLabel = selectedWeights.get(productId) || "1kg";
  const weightObj = getWeightOption(weightLabel);
  const unitPrice = calculatePackPrice(product.pricePerKg, weightObj.kg);
  const key = `${product.id}__${weightLabel}`;

  const existing = cart.find((item) => item.key === key);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      key,
      productId: product.id,
      nameEn: product.nameEn,
      nameOr: product.nameOr,
      pricePerKg: product.pricePerKg,
      weightLabel,
      weightKg: weightObj.kg,
      unitPrice,
      quantity: 1,
    });
  }

  updateCartUI();
  showToast(`Added ${product.nameEn} (${weightLabel}) to cart`);
}

function getCartTotals() {
  return cart.reduce(
    (acc, item) => {
      acc.totalItems += item.quantity;
      acc.grandTotal += item.unitPrice * item.quantity;
      return acc;
    },
    { totalItems: 0, grandTotal: 0 }
  );
}

function updateCartUI() {
  const { totalItems, grandTotal } = getCartTotals();

  headerCartBadge.textContent = String(totalItems);

  if (totalItems > 0) {
    floatingCartBar.hidden = false;
    floatingItemCount.textContent = `${totalItems} ${totalItems === 1 ? "Item" : "Items"}`;
    floatingGrandTotal.textContent = formatINR(grandTotal);
  } else {
    floatingCartBar.hidden = true;
  }

  renderModalCartItems();
}

function renderModalCartItems() {
  const { grandTotal } = getCartTotals();

  if (cart.length === 0) {
    emptyCartState.hidden = false;
    cartContentWrapper.hidden = true;
    cartItemsList.innerHTML = "";
    modalGrandTotal.textContent = formatINR(0);
    return;
  }

  emptyCartState.hidden = true;
  cartContentWrapper.hidden = false;
  modalGrandTotal.textContent = formatINR(grandTotal);

  cartItemsList.innerHTML = cart
    .map((item) => {
      const subtotal = item.unitPrice * item.quantity;
      return `
        <li class="cart-item-row" data-cart-key="${item.key}">
          <div class="cart-item-info">
            <strong>${item.nameEn} <span lang="or">(${item.nameOr})</span></strong>
            <span class="cart-item-meta">${item.weightLabel} pack • ${formatINR(item.unitPrice)} each (₹${item.pricePerKg}/kg)</span>
          </div>
          <div class="cart-item-controls">
            <div class="qty-stepper">
              <button type="button" class="qty-step-btn" data-qty-delta="-1" aria-label="Decrease quantity">−</button>
              <span class="qty-count">${item.quantity}</span>
              <button type="button" class="qty-step-btn" data-qty-delta="1" aria-label="Increase quantity">+</button>
            </div>
            <span class="cart-item-subtotal">${formatINR(subtotal)}</span>
            <button type="button" class="remove-item-btn" data-remove-item aria-label="Remove item">🗑️</button>
          </div>
        </li>
      `;
    })
    .join("");
}

function handleCartListClick(event) {
  const row = event.target.closest("[data-cart-key]");
  if (!row) return;
  const key = row.dataset.cartKey;
  const item = cart.find((entry) => entry.key === key);
  if (!item) return;

  const qtyBtn = event.target.closest("[data-qty-delta]");
  if (qtyBtn) {
    const delta = Number(qtyBtn.dataset.qtyDelta);
    item.quantity += delta;
    if (item.quantity <= 0) {
      cart = cart.filter((entry) => entry.key !== key);
    }
    updateCartUI();
    return;
  }

  if (event.target.closest("[data-remove-item]")) {
    cart = cart.filter((entry) => entry.key !== key);
    updateCartUI();
  }
}

function openCheckoutModal() {
  checkoutError.hidden = true;
  checkoutFormView.hidden = false;
  checkoutSuccessView.hidden = true;
  renderModalCartItems();
  checkoutModal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeCheckoutModal() {
  checkoutModal.hidden = true;
  document.body.style.overflow = "";
}

function generateOrderId() {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SRMC-${year}-${randomDigits}`;
}

function formatDateTime(dateObj) {
  return dateObj.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function generatePdfInvoice(order) {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    throw new Error("PDF library is still loading or unavailable. Please check your internet connection and try again.");
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  // Header Banner
  doc.setFillColor(153, 27, 27);
  doc.rect(0, 0, pageWidth, 38, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text(SHOP_INFO.nameEn, pageWidth / 2, 14, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text("Wholesale & Retail Fresh Mushrooms, Paneer & Frozen Veggies", pageWidth / 2, 21, { align: "center" });
  doc.text(SHOP_INFO.address, pageWidth / 2, 27, { align: "center" });
  doc.text(`Mobile: ${SHOP_INFO.phones.join(" / ")}`, pageWidth / 2, 33, { align: "center" });

  // Green Order Meta Strip
  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(134, 239, 172);
  doc.roundedRect(margin, 44, contentWidth, 16, 2, 2, "FD");

  doc.setTextColor(20, 83, 45);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("TAX / RETAIL ORDER BILL", margin + 4, 51);

  doc.setFontSize(10);
  doc.text(`Order ID: ${order.orderId}`, margin + 4, 57);
  doc.setFont("helvetica", "normal");
  doc.text(`Date: ${order.dateTime}`, pageWidth - margin - 4, 54, { align: "right" });

  // Customer Details Box
  doc.setDrawColor(220, 220, 220);
  doc.setFillColor(252, 252, 252);
  doc.roundedRect(margin, 65, contentWidth, 28, 2, 2, "FD");

  doc.setTextColor(31, 41, 55);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("CUSTOMER DETAILS", margin + 4, 72);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(`Name: ${order.customer.name}`, margin + 4, 78);
  doc.text(`Phone: ${order.customer.phone}`, margin + 100, 78);
  doc.text(`Order Mode: ${order.customer.deliveryMode}`, margin + 4, 84);

  const addressLines = doc.splitTextToSize(`Address: ${order.customer.address}`, contentWidth - 8);
  doc.text(addressLines[0] || "", margin + 4, 90);

  // Table Header
  let y = 102;
  doc.setFillColor(185, 28, 28);
  doc.rect(margin, y, contentWidth, 9, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text("#", margin + 3, y + 6);
  doc.text("Product", margin + 12, y + 6);
  doc.text("Weight / Qty", margin + 88, y + 6);
  doc.text("Rate (/kg)", margin + 126, y + 6);
  doc.text("Subtotal", pageWidth - margin - 3, y + 6, { align: "right" });

  y += 9;
  doc.setTextColor(31, 41, 55);
  doc.setFont("helvetica", "normal");

  order.items.forEach((item, index) => {
    const subtotal = item.unitPrice * item.quantity;
    if (index % 2 === 1) {
      doc.setFillColor(249, 250, 251);
      doc.rect(margin, y, contentWidth, 9, "F");
    }
    doc.setDrawColor(235, 235, 235);
    doc.line(margin, y + 9, pageWidth - margin, y + 9);

    doc.text(String(index + 1), margin + 3, y + 6);
    doc.text(item.nameEn, margin + 12, y + 6);
    doc.text(`${item.weightLabel} x ${item.quantity}`, margin + 88, y + 6);
    doc.text(`Rs. ${item.pricePerKg}/kg`, margin + 126, y + 6);
    doc.text(`Rs. ${subtotal.toFixed(2)}`, pageWidth - margin - 3, y + 6, { align: "right" });
    y += 9;
  });

  // Grand Total Box
  y += 6;
  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(21, 128, 61);
  doc.roundedRect(margin + 90, y, contentWidth - 90, 12, 2, 2, "FD");

  doc.setTextColor(20, 83, 45);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("GRAND TOTAL:", margin + 95, y + 8);
  doc.text(`Rs. ${order.grandTotal.toFixed(2)}`, pageWidth - margin - 4, y + 8, { align: "right" });

  // Footer Note
  const footerY = y + 26;
  doc.setDrawColor(220, 220, 220);
  doc.line(margin, footerY, pageWidth - margin, footerY);
  doc.setTextColor(87, 83, 78);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    "Thank you for shopping with SRI RAM MUSHROOM CENTER! Hotel & Event Bulk Orders Accepted.",
    pageWidth / 2,
    footerY + 7,
    { align: "center" }
  );

  doc.save(`SRMC-Bill-${order.orderId}.pdf`);
}

function buildWhatsAppBillText(order) {
  const itemLines = order.items
    .map((item, idx) => {
      const subtotal = item.unitPrice * item.quantity;
      return `${idx + 1}. ${item.nameEn} (${item.nameOr}) - ${item.weightLabel} x ${item.quantity} = ₹${subtotal}`;
    })
    .join("\n");

  return [
    `*${SHOP_INFO.nameEn}*`,
    `(${SHOP_INFO.nameOr})`,
    `*Order ID:* ${order.orderId}`,
    `*Date:* ${order.dateTime}`,
    ``,
    `*Customer Details:*`,
    `Name: ${order.customer.name}`,
    `Phone: ${order.customer.phone}`,
    `Order Mode: ${order.customer.deliveryMode}`,
    `Address: ${order.customer.address}`,
    ``,
    `*Order Items:*`,
    itemLines,
    ``,
    `*Grand Total: ₹${order.grandTotal}*`,
    ``,
    `Please confirm my order. Thank you!`,
  ].join("\n");
}

function buildWhatsAppUrl(text) {
  return `https://wa.me/${SHOP_INFO.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

function handleDeliveryModeChange() {
  const selected = checkoutForm.querySelector('input[name="deliveryMode"]:checked')?.value || "Delivery";
  if (selected === "Pickup") {
    customerAddressInput.required = false;
    addressReqStar.hidden = true;
    if (!customerAddressInput.value.trim()) {
      customerAddressInput.placeholder = "Optional for Shop Pickup (Haridakhandi Road, Berhampur)";
    }
  } else {
    customerAddressInput.required = true;
    addressReqStar.hidden = false;
    customerAddressInput.placeholder = "House / Street / Landmark in Berhampur";
  }
}

function handleCheckoutSubmit(event) {
  event.preventDefault();
  checkoutError.hidden = true;

  if (cart.length === 0) {
    checkoutError.textContent = "Your cart is empty. Please add at least one product.";
    checkoutError.hidden = false;
    return;
  }

  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.replace(/\D/g, "");
  const deliveryMode =
    checkoutForm.querySelector('input[name="deliveryMode"]:checked')?.value || "Delivery";
  const rawAddress = customerAddressInput.value.trim();

  if (!name) {
    checkoutError.textContent = "Please enter Customer Name.";
    checkoutError.hidden = false;
    return;
  }

  if (phone.length < 10) {
    checkoutError.textContent = "Please enter a valid 10-digit Customer Phone Number.";
    checkoutError.hidden = false;
    return;
  }

  if (deliveryMode === "Delivery" && !rawAddress) {
    checkoutError.textContent = "Please enter a Delivery Address or choose Shop Pickup.";
    checkoutError.hidden = false;
    return;
  }

  const { grandTotal } = getCartTotals();
  const order = {
    orderId: generateOrderId(),
    dateTime: formatDateTime(new Date()),
    customer: {
      name,
      phone,
      deliveryMode: deliveryMode === "Pickup" ? "Shop Pickup" : "Home Delivery",
      address:
        rawAddress ||
        (deliveryMode === "Pickup" ? "Shop Pickup - Haridakhandi Road, Berhampur" : ""),
    },
    items: cart.map((item) => ({ ...item })),
    grandTotal,
  };

  try {
    generatePdfInvoice(order);
  } catch (err) {
    checkoutError.textContent = err.message;
    checkoutError.hidden = false;
    return;
  }

  const billText = buildWhatsAppBillText(order);
  const waUrl = buildWhatsAppUrl(billText);

  lastCompletedOrder = order;
  confirmOrderId.textContent = order.orderId;
  confirmGrandTotal.textContent = formatINR(order.grandTotal);
  whatsappBillPreview.textContent = billText;
  whatsappConfirmLink.href = waUrl;

  // Open WhatsApp immediately with formatted bill
  window.open(waUrl, "_blank", "noopener,noreferrer");

  // Clear active cart and show confirmation message
  cart = [];
  updateCartUI();
  checkoutForm.reset();
  handleDeliveryModeChange();

  checkoutFormView.hidden = true;
  checkoutSuccessView.hidden = false;
}

function renderBulkQuickChips() {
  bulkQuickChips.innerHTML = PRODUCTS.map(
    (product) => `
      <button type="button" class="quick-chip" data-bulk-item="${product.nameEn}">
        + ${product.nameEn}
      </button>
    `
  ).join("");
}

function handleBulkQuickChipClick(event) {
  const chip = event.target.closest("[data-bulk-item]");
  if (!chip) return;
  const itemName = chip.dataset.bulkItem;
  const current = bulkItemsTextarea.value.trim();
  const line = `- ${itemName}: __ kg`;
  bulkItemsTextarea.value = current ? `${current}\n${line}` : line;
  bulkItemsTextarea.focus();
}

function handleBulkOrderSubmit(event) {
  event.preventDefault();
  bulkFormError.hidden = true;
  bulkFormSuccess.hidden = true;

  const name = document.getElementById("bulkName").value.trim();
  const phone = document.getElementById("bulkPhone").value.replace(/\D/g, "");
  const eventDate = document.getElementById("bulkDate").value;
  const eventName = document.getElementById("bulkEventName").value.trim();
  const itemsText = bulkItemsTextarea.value.trim();

  if (!name || phone.length < 10 || !eventDate || !eventName || !itemsText) {
    bulkFormError.textContent =
      "Please fill in Name, 10-digit Phone, Event Date, Event/Hotel Name, and Required Items in kg.";
    bulkFormError.hidden = false;
    return;
  }

  const bulkMessage = [
    `*${SHOP_INFO.nameEn} — BULK ORDER INQUIRY*`,
    `(${SHOP_INFO.nameOr})`,
    ``,
    `*Contact Name:* ${name}`,
    `*Phone:* ${phone}`,
    `*Event / Delivery Date:* ${eventDate}`,
    `*Hotel / Event Name:* ${eventName}`,
    ``,
    `*Required Items & Quantities:*`,
    itemsText,
    ``,
    `Please share wholesale rates & availability.`,
  ].join("\n");

  const waUrl = buildWhatsAppUrl(bulkMessage);
  bulkWaFallbackLink.href = waUrl;
  bulkFormSuccess.hidden = false;

  window.open(waUrl, "_blank", "noopener,noreferrer");
}

function init() {
  renderCatalog();
  renderBulkQuickChips();
  updateCartUI();
  handleDeliveryModeChange();

  productGrid.addEventListener("click", handleCatalogClick);
  headerCartBtn.addEventListener("click", openCheckoutModal);
  floatingCartTrigger.addEventListener("click", openCheckoutModal);
  closeModalBtn.addEventListener("click", closeCheckoutModal);
  browseProductsBtn.addEventListener("click", closeCheckoutModal);

  checkoutModal.addEventListener("click", (event) => {
    if (event.target === checkoutModal) {
      closeCheckoutModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !checkoutModal.hidden) {
      closeCheckoutModal();
    }
  });

  cartItemsList.addEventListener("click", handleCartListClick);

  clearCartBtn.addEventListener("click", () => {
    cart = [];
    updateCartUI();
  });

  checkoutForm.querySelectorAll('input[name="deliveryMode"]').forEach((radio) => {
    radio.addEventListener("change", handleDeliveryModeChange);
  });

  checkoutForm.addEventListener("submit", handleCheckoutSubmit);

  redownloadPdfBtn.addEventListener("click", () => {
    if (lastCompletedOrder) {
      generatePdfInvoice(lastCompletedOrder);
    }
  });

  newOrderBtn.addEventListener("click", () => {
    closeCheckoutModal();
  });

  bulkQuickChips.addEventListener("click", handleBulkQuickChipClick);
  bulkOrderForm.addEventListener("submit", handleBulkOrderSubmit);
}

document.addEventListener("DOMContentLoaded", init);
