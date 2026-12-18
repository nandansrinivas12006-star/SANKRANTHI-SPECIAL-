const products = {
  mix: {
    name: "Ellu-Bella Mix",
    prices: { "250g": 62, "500g": 125, "1kg": 250 }
  },
  plain: {
    name: "Ellu-Bella",
    prices: { "250g": 65, "500g": 130, "1kg": 260 }
  },
  candy: {
    name: "Sugar Candy",
    prices: { "250g": 35, "500g": 70, "1kg": 140 }
  }
};

const cart = [];
const cartDialog = document.getElementById("cart-dialog");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("bag-count");
const cartHeadingCount = document.getElementById("cart-heading-count");
const cartSubtotal = document.getElementById("cart-subtotal");
const emptyCart = document.getElementById("empty-cart");
const cartCheckout = document.getElementById("cart-checkout");
const checkoutForm = document.getElementById("checkout-form");
const fulfilment = document.getElementById("fulfilment");
const addressField = document.getElementById("address-field");
const addressInput = document.getElementById("customer-address");
const paymentMethod = document.getElementById("payment-method");
const payUpiButton = document.getElementById("pay-upi");
const upiDetails = document.getElementById("upi-details");
const copyUpiButton = document.getElementById("copy-upi");
const confirmUpiPaymentButton = document.getElementById("confirm-upi-payment");
const orderStatus = document.getElementById("order-status");
const upiQr = document.getElementById("upi-qr");
const upiQrImage = document.getElementById("upi-qr-image");
const upiQrAmount = document.getElementById("upi-qr-amount");
const paymentNote = document.querySelector(".payment-note");
const toast = document.getElementById("toast");
const trackingForm = document.getElementById("tracking-form");
const trackingOrderId = document.getElementById("tracking-order-id");
const trackingFeedback = document.getElementById("tracking-feedback");
const trackingResult = document.getElementById("tracking-result");
let orderReference = "";
let toastTimeout;

const formatPrice = (amount) => `₹${amount.toLocaleString("en-IN")}`;

const getItemCount = () => cart.reduce((total, item) => total + item.quantity, 0);

const getSubtotal = () => cart.reduce((total, item) => {
  return total + products[item.productId].prices[item.size] * item.quantity;
}, 0);

const getUpiPaymentUrl = (reference) => {
  const pa = "9741114292@ybl";
  const pn = "nandan ks";
  const tn = `Pavitra order ${reference}`;
  return `upi://pay?pa=${pa}&pn=${pn}&am=${getSubtotal().toFixed(2)}&cu=INR&tn=${tn}`;
};

const updateUpiQr = () => {
  const isCod = paymentMethod.value === "Cash on Delivery";
  upiQr.hidden = isCod || !cart.length;
  if (isCod || !cart.length) return;

  const paymentUrl = getUpiPaymentUrl(getOrderReference());
  upiQrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(paymentUrl)}`;
  upiQrAmount.textContent = formatPrice(getSubtotal());
};

const showToast = (message) => {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("visible"), 2600);
};

const resetOrderReference = () => {
  orderReference = "";
  orderStatus.hidden = true;
  orderStatus.textContent = "";
};

const getOrderReference = () => {
  if (!orderReference) {
    orderReference = `PF-${Date.now().toString(36).toUpperCase()}`;
  }
  return orderReference;
};

const renderCart = () => {
  const itemCount = getItemCount();
  const hasItems = cart.length > 0;
  cartCount.textContent = String(itemCount);
  cartHeadingCount.textContent = `(${itemCount})`;
  document.querySelector("[data-open-cart]").setAttribute(
    "aria-label",
    `Open shopping bag, ${itemCount} ${itemCount === 1 ? "item" : "items"}`
  );
  emptyCart.hidden = hasItems;
  cartCheckout.hidden = !hasItems;
  cartItems.innerHTML = cart.map((item) => {
    const product = products[item.productId];
    const itemTotal = product.prices[item.size] * item.quantity;
    return `
      <article class="cart-line">
        <div>
          <h3>${product.name}</h3>
          <p>${item.size} · ${formatPrice(product.prices[item.size])} each</p>
        </div>
        <div class="cart-line-end">
          <div class="quantity-control" aria-label="${product.name}, ${item.size} quantity">
            <button type="button" data-quantity="-1" data-product="${item.productId}" data-size="${item.size}" aria-label="Remove one ${product.name}">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-quantity="1" data-product="${item.productId}" data-size="${item.size}" aria-label="Add one ${product.name}">+</button>
          </div>
          <span class="cart-line-price">${formatPrice(itemTotal)}</span>
        </div>
      </article>
    `;
  }).join("");
  cartSubtotal.textContent = formatPrice(getSubtotal());
  updateUpiQr();
};

const addToCart = (productId, size) => {
  const existingItem = cart.find((item) => item.productId === productId && item.size === size);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ productId, size, quantity: 1 });
  }
  resetOrderReference();
  renderCart();
  showToast(`${products[productId].name} added to your bag`);
};

document.querySelectorAll(".product-card").forEach((card) => {
  const productId = card.dataset.product;
  card.querySelector("[data-add]").addEventListener("click", () => {
    const size = card.querySelector(".size-select").value;
    addToCart(productId, size);
  });
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-quantity]");
  if (!button) return;

  const itemIndex = cart.findIndex((item) => {
    return item.productId === button.dataset.product && item.size === button.dataset.size;
  });
  if (itemIndex < 0) return;

  cart[itemIndex].quantity += Number(button.dataset.quantity);
  if (cart[itemIndex].quantity <= 0) cart.splice(itemIndex, 1);
  resetOrderReference();
  renderCart();
});

document.querySelector("[data-open-cart]").addEventListener("click", () => {
  cartDialog.showModal();
});

document.querySelectorAll("[data-close-cart]").forEach((button) => {
  button.addEventListener("click", () => cartDialog.close());
});

cartDialog.addEventListener("click", (event) => {
  if (event.target === cartDialog) cartDialog.close();
});

fulfilment.addEventListener("change", () => {
  const needsAddress = fulfilment.value === "Delivery";
  addressField.hidden = !needsAddress;
  addressInput.required = needsAddress;
});

const updatePaymentMethod = () => {
  const isCod = paymentMethod.value === "Cash on Delivery";
  payUpiButton.hidden = isCod;
  confirmUpiPaymentButton.hidden = isCod;
  upiDetails.hidden = isCod;
  copyUpiButton.hidden = isCod;
  upiQr.hidden = isCod;
  paymentNote.textContent = isCod
    ? "Cash on Delivery is available only after the order is confirmed on WhatsApp."
    : "After paying, tap “I have paid — send order” to send your order on WhatsApp. Payment is not automatically verified.";
  updateUpiQr();
};

paymentMethod.addEventListener("change", updatePaymentMethod);

checkoutForm.addEventListener("input", resetOrderReference);
checkoutForm.addEventListener("change", resetOrderReference);

const getOrderDetails = () => {
  const formData = new FormData(checkoutForm);
  const items = cart.map((item) => {
    const product = products[item.productId];
    return `${product.name} (${item.size}) × ${item.quantity} — ${formatPrice(product.prices[item.size] * item.quantity)}`;
  });
  const fulfilmentType = formData.get("fulfilment");
  const paymentMethodType = formData.get("paymentMethod");
  const lines = [
    `Hello Pavitra Foods! I'd like to place order ${getOrderReference()}.`,
    "",
    ...items,
    "",
    `Item subtotal: ${formatPrice(getSubtotal())}`,
    "Please confirm any delivery charges before payment.",
    "",
    `Name: ${formData.get("name")}`,
    `Phone: ${formData.get("phone")}`,
    `Fulfilment: ${fulfilmentType}`,
    `Payment method: ${paymentMethodType}`
  ];
  if (fulfilmentType === "Delivery") {
    lines.push(`Address: ${formData.get("address")}`);
  }
  return { reference: orderReference, lines };
};

const sendOrderToWhatsApp = (paymentStatus) => {
  if (!cart.length || !checkoutForm.reportValidity()) return false;

  const order = getOrderDetails();
  const lines = [...order.lines];
  if (paymentStatus) {
    lines.splice(lines.length, 0, "", `Payment status: ${paymentStatus}`, `Paid amount: ${formatPrice(getSubtotal())}`);
  }

  const whatsappUrl = `https://wa.me/919741114292?text=${encodeURIComponent(lines.join("\n"))}`;
  const whatsappWindow = window.open(whatsappUrl, "_blank");
  if (!whatsappWindow) {
    showToast("Allow pop-ups to send your order on WhatsApp.");
    return false;
  }
  whatsappWindow.opener = null;
  orderStatus.textContent = `Your order message is ready in WhatsApp. Send it to place your order. We'll confirm shortly. For updates, reply in WhatsApp with order ID ${order.reference}.`;
  orderStatus.hidden = false;
  showToast(`Order ${order.reference} is ready to send on WhatsApp`);
  return true;
};

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  sendOrderToWhatsApp();
});

document.getElementById("pay-upi").addEventListener("click", () => {
  if (!cart.length || !checkoutForm.reportValidity()) return;
  if (paymentMethod.value === "Cash on Delivery") {
    showToast("Cash on Delivery does not require UPI payment.");
    return;
  }

  const order = getOrderDetails();
  const paymentUrl = getUpiPaymentUrl(order.reference);
  const androidIntentUrl = paymentUrl.startsWith("upi://")
    ? `intent://${paymentUrl.slice("upi://".length)}#Intent;scheme=upi;end`
    : paymentUrl;

  const paymentLink = document.createElement("a");
  paymentLink.href = /Android/i.test(navigator.userAgent) ? androidIntentUrl : paymentUrl;
  paymentLink.style.display = "none";
  document.body.appendChild(paymentLink);
  paymentLink.click();
  paymentLink.remove();

  window.setTimeout(() => {
    showToast(`If no UPI app opened, pay ₹${getSubtotal()} to 9741114292@ybl`);
  }, 1800);
});

confirmUpiPaymentButton.addEventListener("click", () => {
  sendOrderToWhatsApp("UPI payment completed — please verify");
});

copyUpiButton.addEventListener("click", async () => {
  if (!cart.length) return;
  const order = getOrderDetails();
  const copyText = `Pavitra Foods UPI payment\nAmount: ₹${getSubtotal()}\nUPI ID: 9741114292@ybl\nPayee: nandan ks\nOrder: ${order.reference}`;

  try {
    await navigator.clipboard.writeText(copyText);
  } catch {
    const copyField = document.createElement("textarea");
    copyField.value = copyText;
    copyField.setAttribute("readonly", "");
    copyField.style.position = "fixed";
    copyField.style.opacity = "0";
    document.body.appendChild(copyField);
    copyField.select();
    document.execCommand("copy");
    copyField.remove();
  }

  showToast("UPI payment details copied");
});

trackingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const enteredOrderId = trackingOrderId.value.trim().toUpperCase();
  const isDemoOrder = enteredOrderId === "PF-DEMO-2026";

  trackingResult.hidden = !isDemoOrder;
  trackingFeedback.hidden = isDemoOrder;
  trackingFeedback.textContent = isDemoOrder
    ? ""
    : "This demo only recognizes PF-DEMO-2026. Live order lookup is not connected.";
});

trackingOrderId.addEventListener("input", () => {
  trackingResult.hidden = true;
  trackingFeedback.hidden = true;
});

const navToggle = document.querySelector(".nav-toggle");
const mainNav = document.querySelector(".main-nav");

navToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
  });
});

document.getElementById("year").textContent = String(new Date().getFullYear());
updatePaymentMethod();
renderCart();
