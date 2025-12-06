document.addEventListener("DOMContentLoaded", () => {
  const cartList = document.getElementById("cart-items");
  const totalDisplay = document.getElementById("total");
  const taxDisplay = document.getElementById("tax");
  const shippingDisplay = document.getElementById("shipping");
  const grandTotalDisplay = document.getElementById("grandTotal");
  const cartCount = document.getElementById("cart-count");
  const zipInput = document.getElementById("zipCost");
  const methodSelect = document.getElementById("shippingMethod");
  const promoInput = document.getElementById("promoCode");
  const promoButton = document.getElementById("applyPromo");
  const promoMessage = document.getElementById("promoMessage");
  const paypalContainer = document.getElementById("paypal-button-container");

  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  let promoDiscount = 0;

  function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    cartCount.textContent = totalItems;
    cartCount.classList.add("updated");
    setTimeout(() => cartCount.classList.remove("updated"), 300);
  }

  function calculateShipping(zip, method) {
    const baseZip = 2816;
    const enteredZip = parseInt(zip);
    if (isNaN(enteredZip) || zip.length < 5) return 0;

    const distance = Math.abs(enteredZip - baseZip);
    let shipping = 0;

    if (method === "standard") {
      shipping = 15 + Math.min(Math.floor(distance / 500), 15);
    } else if (method === "expedited") {
      shipping = 35 + Math.min(Math.floor(distance / 500), 10);
    } else if (method === "express") {
      shipping = 40 + Math.floor(distance / 500);
    }

    return shipping;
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

  function updateCartDisplay() {
    cart = JSON.parse(localStorage.getItem("cart")) || [];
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
    } else {
      if (paypalContainer) paypalContainer.innerHTML = "";
    }

    cart.forEach((item, index) => {
      const li = document.createElement("li");
      li.className = "cart-item";
      const price = typeof item.price === "string"
        ? parseFloat(item.price.replace(/[^\d.]/g, ""))
        : Number(item.price);
      const quantity = parseInt(item.quantity) || 1;
      subtotal += price * quantity;

      li.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px;">
          <div style="display: flex; align-items: center; gap: 12px; flex: 1;">
            <img src="${item.image || 'placeholder.jpg'}" alt="${item.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 6px;">
            <div style="flex: 1;">
              <strong>${item.name}</strong><br>
              $${price.toFixed(2)}
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px; min-width: 100px; justify-content: flex-end;">
            ${quantity > 1 ? `<button class="decrease" data-index="${index}">−</button>` : ""}
            <span class="quantity">${quantity}</span>
            <button class="increase" data-index="${index}">+</button>
            <button class="trash-icon" data-index="${index}">🗑️</button>
          </div>
        </div>
      `;
      cartList.appendChild(li);
    });

    const tax = subtotal * 0.07;
    const zip = zipInput?.value || "02816";
    const method = methodSelect?.value || "standard";
    const shipping = calculateShipping(zip, method);
    const discountedSubtotal = subtotal * (1 - promoDiscount);
    const grandTotal = discountedSubtotal + tax + shipping;

    totalDisplay.textContent = discountedSubtotal.toFixed(2);
    taxDisplay.textContent = tax.toFixed(2);
    shippingDisplay.textContent = shipping.toFixed(2);
    grandTotalDisplay.textContent = grandTotal.toFixed(2);

    attachCartListeners();
  }

  function attachCartListeners() {
    cartList.querySelectorAll(".increase").forEach(btn => {
      btn.addEventListener("click", () => {
        const index = parseInt(btn.dataset.index);
        cart[index].quantity += 1;
        localStorage.setItem("cart", JSON.stringify(cart));
        updateCartDisplay();
        updateCartCount();
      });
    });

    cartList.querySelectorAll(".decrease").forEach(btn => {
      btn.addEventListener("click", () => {
        const index = parseInt(btn.dataset.index);
        if (cart[index].quantity > 1) {
          cart[index].quantity -= 1;
          localStorage.setItem("cart", JSON.stringify(cart));
          updateCartDisplay();
          updateCartCount();
        }
      });
    });

    cartList.querySelectorAll(".trash-icon").forEach(btn => {
      btn.addEventListener("click", () => {
        const index = parseInt(btn.dataset.index);
        cart.splice(index, 1);
        localStorage.setItem("cart", JSON.stringify(cart));
        updateCartDisplay();
        updateCartCount();
      });
    });
  }

  promoButton.addEventListener("click", () => {
    applyPromo(promoInput.value.trim());
  });

  methodSelect.addEventListener("change", updateCartDisplay);
  zipInput.addEventListener("input", updateCartDisplay);

  updateCartCount();
  updateCartDisplay();
});