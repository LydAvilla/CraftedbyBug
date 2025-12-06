document.addEventListener("DOMContentLoaded", () => {
  const BACKEND_URL = "http://localhost:3000"; // Update if deployed

  // 🧼 Copy shipping to billing
  const copyBtn = document.getElementById("copyShipping");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      const fields = ["firstName", "lastName", "address", "city", "state", "zip"];
      fields.forEach(id => {
        const from = document.getElementById(id);
        const to = document.getElementById("billing_" + id);
        if (from && to) {
          to.value = from.value;
        }
      });
      showToast("Billing info copied from shipping ✨");
    });
  }

  // 🔧 DOM Elements
  const cartList = document.getElementById("cart-items");
  const totalDisplay = document.getElementById("total");
  const taxDisplay = document.getElementById("tax");
  const shippingDisplay = document.getElementById("shipping");
  const grandTotalDisplay = document.getElementById("grandTotal");
  const zipInput = document.getElementById("zipCost");
  const methodSelect = document.getElementById("shippingMethod");
  const promoInput = document.getElementById("promoCode");
  const promoButton = document.getElementById("applyPromo");
  const promoMessage = document.getElementById("promoMessage");
  const cartCount = document.getElementById("cart-count");
  const paypalContainer = document.getElementById("paypal-button-container");
  const deliveryEstimateDisplay = document.getElementById("deliveryEstimate");

  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  let promoDiscount = 0;

  // 📍 Autofill ZIP from browser
  if (navigator.geolocation && zipInput) {
    navigator.geolocation.getCurrentPosition(pos => {
      fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${pos.coords.latitude}&longitude=${pos.coords.longitude}`)
        .then(res => res.json())
        .then(data => {
          if (data.postcode && !zipInput.value) {
            zipInput.value = data.postcode;
            updateCartDisplay();
            updateDeliveryEstimate();
          }
        });
    });
  }

  // 📦 Delivery Estimate
  function updateDeliveryEstimate() {
    const method = methodSelect?.value || "standard";
    const today = new Date();
    let daysToAdd = method === "express" ? 1 : method === "expedited" ? 3 : 5;
    const deliveryDate = new Date(today.setDate(today.getDate() + daysToAdd));
    if (deliveryEstimateDisplay) {
      deliveryEstimateDisplay.textContent = deliveryDate.toLocaleDateString("en-US", {
        weekday: "long", month: "short", day: "numeric"
      });
    }
  }

  // 🛒 Cart Utilities
  function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    if (cartCount) {
      cartCount.textContent = totalItems;
      cartCount.classList.add("updated");
      setTimeout(() => cartCount.classList.remove("updated"), 300);
    }
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "cart-toast";
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  function addToCart(item) {
    const cleanPrice = typeof item.price === "string"
      ? parseFloat(item.price.replace(/[^0-9.]/g, ""))
      : item.price;

    const existing = cart.find(c => c.name === item.name && c.price === cleanPrice);
    if (existing) {
      existing.quantity = (existing.quantity || 1) + 1;
    } else {
      cart.push({ ...item, price: cleanPrice, quantity: 1 });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
    updateCartDisplay();
    showToast(`${item.name} added to cart!`);
  }

  function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartDisplay();
  }

  function calculateShipping(method) {
    switch (method) {
      case "express": return 45;
      case "expedited": return 20;
      case "standard":
      default: return 10;
    }
  }

  function applyPromo(code) {
    const validCodes = {
      "BUG10": 0.10,
      "LOYALTY15": 0.15
    };
    promoDiscount = validCodes[code.toUpperCase()] || 0;
    promoMessage.textContent = promoDiscount
      ? `Promo applied: ${Math.round(promoDiscount * 100)}% off`
      : "Invalid code";
    updateCartDisplay();
  }

  if (promoButton) {
    promoButton.addEventListener("click", () => {
      applyPromo(promoInput.value.trim());
    });
  }

  if (methodSelect) {
    methodSelect.addEventListener("change", () => {
      updateCartDisplay();
      updateDeliveryEstimate();
    });
  }

  if (zipInput) {
    zipInput.addEventListener("input", () => {
      updateCartDisplay();
    });
  }

  // 🧾 Cart Display
  function updateCartDisplay() {
    cart = JSON.parse(localStorage.getItem("cart")) || [];
    if (!Array.isArray(cart)) {
      console.warn("🛒 Cart data corrupted. Resetting.");
      localStorage.removeItem("cart");
      cart = [];
    }

    if (!cartList || !totalDisplay || !taxDisplay || !shippingDisplay || !grandTotalDisplay) return;

    cartList.innerHTML = "";
    let subtotal = 0;

    if (cart.length === 0) {
      cartList.innerHTML = "<li class='cart-empty'>Your cart is empty.</li>";
      [totalDisplay, taxDisplay, shippingDisplay, grandTotalDisplay].forEach(el => el.textContent = "0.00");
      if (paypalContainer) {
        paypalContainer.innerHTML = `
          <p style="text-align:center; color:#777; font-size:0.95rem;">
            Add something to your cart to unlock checkout ✨
          </p>`;
      }
      return;
    }

    cart.forEach((item, index) => {
      const li = document.createElement("li");
      li.className = "cart-item";

      const name = item.name || "Item";
      const price = typeof item.price === "string"
        ? parseFloat(item.price.replace(/[^0-9.]/g, ""))
        : Number(item.price);
      const quantity = parseInt(item.quantity) || 1;
      const image = item.image || "";

      subtotal += price * quantity;

      li.innerHTML = `
        <div class="cart-item-content" style="display:flex; align-items:center; gap:1rem;">
          ${image ? `<img src="${image}" alt="${name}" style="width:60px; height:auto; border-radius:6px;" />` : ""}
          <div>
            <strong>${name}</strong><br>
            $${price.toFixed(2)} × ${quantity}
          </div>
          <div class="cart-controls" style="margin-left:auto; display:flex; align-items:center; gap:0.5rem;">
            <span class="trash-icon" style="cursor:pointer;">🗑️</span>
            <span class="quantity-control">
              <span style="cursor:pointer;" class="decrease">${quantity > 1 ? "&lt;" : ""}</span>
              <span> ${quantity} </span>
              <span style="cursor:pointer;" class="increase">&gt;</span>
            </span>
          </div>
        </div>
      `;

      li.querySelector(".trash-icon").onclick = () => {
        cart.splice(index, 1);
        saveCart();
      };

      const decreaseBtn = li.querySelector(".decrease");
      const increaseBtn = li.querySelector(".increase");

      if (decreaseBtn) {
        decreaseBtn.onclick = () => {
          if (item.quantity > 1) {
            item.quantity--;
            saveCart();
          }
        };
      }

      if (increaseBtn) {
        increaseBtn.onclick = () => {
          item.quantity++;
          saveCart();
        };
      }

      cartList.appendChild(li);
    });

    const tax = subtotal * 0.07;
    const method = methodSelect?.value || "standard";
    const shipping = calculateShipping(method);
    const discount = subtotal * promoDiscount;
    const grandTotal = subtotal + tax + shipping - discount;

    totalDisplay.textContent = subtotal.toFixed(2);
    taxDisplay.textContent = tax.toFixed(2);
    shippingDisplay.textContent = shipping.toFixed(2);
    grandTotalDisplay.textContent = grandTotal.toFixed(2);

    updateCartCount();
    updateDeliveryEstimate();
    renderPayPal(grandTotal.toFixed(2));
  });