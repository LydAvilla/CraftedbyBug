const { raw } = require("express");

// 📦 Product Map with image, bundle flags, and seasonal aliases
const productMap = {
  // 📚 Book-ish & Bundles
  cozycorner: { name: "Bookmarks", price: 4.00, image: "bookmark1.png" },
  sipandread: { name: "Sip & Read Bundle", price: 10.00, image: "images/sipandread-thumb.jpg", isBundle: true },
  snowbound: { name: "Snowbound & Storybound Box", price: 28.00, image: "images/snowbound-thumb.jpg", isBundle: true },
  buildabundle: { name: "Build-a-Bundle Station", price: 25.00, image: "images/buildabundle-thumb.jpg", isBundle: true },
  blinddate: { name: "Blind Date with a Book", price: 20.00, image: "images/blinddate-thumb.jpg" },

  // 👕 Clothing
  cozyhoodie: { name: "Cozy Bug Hoodie", price: 29.99, image: "images/cozyhoodie-thumb.jpg" },

  // ❄️ Seasonal Bundles
  wintermug: { name: "Winter Mug Bundle", price: 18.00, image: "images/wintermug-thumb.jpg", isBundle: true },
  snuggleset: { name: "Snuggle Set", price: 42.00, image: "images/snuggleset-thumb.jpg", isBundle: true },
  tumblerbundle: { name: "Winter Tumbler Bundle", price: 36.00, image: "images/tumblerbundle-thumb.jpg", isBundle: true },
  sipscent: { name: "Sip & Scent Bundle", price: 28.00, image: "images/sipscent-thumb.jpg", isBundle: true },
  readingnook: { name: "Winter Reading Nook", price: 48.00, image: "images/readingnook-thumb.jpg", isBundle: true },
  selfcarekit: { name: "Self-Care Sunday Kit", price: 32.00, image: "images/selfcarekit-thumb.jpg", isBundle: true },
  puppycuddles: { name: "Puppy Cuddles", price: 32.00, image: "images/puppycuddles-thumb.jpg", isBundle: true },

  // 🐾 Pet Collection
  petbed: { name: "Handmade Pet Bed", price: 38.00, image: "images/petbed-thumb.jpg" },
  collarleash: { name: "Collar & Leash Set", price: 24.00, image: "images/collarleash-thumb.jpg" },
  horselead: { name: "Horse Lead", price: 30.00, image: "images/horselead-thumb.jpg" },
  saddlestrap: { name: "Saddle Safety Strap", price: 18.00, image: "images/saddlestrap-thumb.jpg" },
  bowlstand: { name: "Custom Wooden Bowl Stand", price: 34.00, image: "images/bowlstand-thumb.jpg" },
  cozypupbundle: { name: "Cozy Pup Bundle", price: 58.00, image: "images/cozypupbundle-thumb.jpg", isBundle: true },
  dogtag: { name: "Dog Tag", price: 15.00, image: "pets7.png" },

  // 🏡 Home Decor
  rusticphotoframe: { name: "Rustic Photo Frame", price: 16.00, image: "images/homedecor1.jpg" },
  corkcoasters: { name: "Cork Coaster Set", price: 12.00, image: "images/homedecor2.jpg" },
  stoneslabcoasters: { name: "Stone Slab Coasters", price: 18.00, image: "images/homedecor3.jpg" },
  welcomesign: { name: "Welcome Sign", price: 22.00, image: "images/homedecor4.jpg" },
  cozywallart: { name: "Cozy Wall Art", price: 19.99, image: "images/homedecor5.jpg" },

  // 🔁 Seasonal Aliases for HTML compatibility
  cozybundle: { name: "Snuggle Set", price: 42.00, image: "images/snuggleset-thumb.jpg", isBundle: true },
  sipandscentbundle: { name: "Sip & Scent Bundle", price: 28.00, image: "images/sipscent-thumb.jpg", isBundle: true },
  winterreadingnook: { name: "Winter Reading Nook", price: 48.00, image: "images/readingnook-thumb.jpg", isBundle: true },
  selfcaresunday: { name: "Self-Care Sunday Kit", price: 32.00, image: "images/selfcarekit-thumb.jpg", isBundle: true },

  // 💍 Jewelry
  pawprintnecklace: { name: "Paw Print Necklace", price: 22.00, image: "images/jewelry1.jpg" },
  thumbprintnecklace: { name: "Thumbprint Necklace", price: 26.00, image: "images/jewelry2.jpg" },
  initialnecklace: { name: "Initial Necklace", price: 20.00, image: "images/jewelry3.jpg" },
  ovalcharm: { name: "Custom Oval Charm", price: 28.00, image: "images/jewelry4.jpg" },
  bugcharmnecklace: { name: "Bug Charm Necklace", price: 24.99, image: "images/jewelry5.jpg" }
};

// 🗂️ Page Overrides for Custom HTML Routing
const pageOverridesMap = {
  // 💍 Jewelry
  "Paw Print Necklace": "jewelry1.html",
  "Thumbprint Necklace": "jewelry2.html",
  "Initial Necklace": "jewelry3.html",
  "Custom Oval Charm": "jewelry4.html",
  "Bug Charm Necklace": "jewelry5.html",

  // 🐾 Pet Collection
  "Handmade Pet Bed": "pets1.html",
  "Collar & Leash Set": "pets2.html",
  "Horse Lead": "pets3.html",
  "Saddle Safety Strap": "pets4.html",
  "Custom Wooden Bowl Stand": "pets5.html",
  "Cozy Pup Bundle": "pets6.html"
};



document.addEventListener("DOMContentLoaded", () => {
  const BACKEND_URL = "http://localhost:3000"; // Update if deployed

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
    });
  }


  // 🔧 DOM Elements
  const cartList = document.getElementById("cart-items");
  const totalDisplay = document.getElementById("total");
  const taxDisplay = document.getElementById("tax");
  const shippingDisplay = document.getElementById("shipping");
  const grandTotalDisplay = document.getElementById("grandTotal");
  const zipInput = document.getElementById("zipCost"); // ✅ updated ID
  const methodSelect = document.getElementById("shippingMethod");
  const promoInput = document.getElementById("promoCode");
  const promoButton = document.getElementById("applyPromo");
  const promoMessage = document.getElementById("promoMessage");
  const cartCount = document.getElementById("cart-count");
  const paypalContainer = document.getElementById("paypal-button-container");
  const deliveryEstimateDisplay = document.getElementById("deliveryEstimate");

  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  if (!Array.isArray(cart)) {
    console.warn("Cart data corruipted. Resetting to empty array.");
    localStorage.removeItem("cart");
    cart = [];
  }

  updateCartDisplay();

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
    let daysToAdd = 5;
    if (method === "expedited") daysToAdd = 3;
    if (method === "express") daysToAdd = 1;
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

  const existing = cart.find(c =>
    c.name === item.name && c.price === cleanPrice
  );

  if (existing) {
    existing.quantity = (existing.quantity || 1) + 1;
  } else {
    cart.push({ ...item, price: cleanPrice, quantity: 1 });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  updateCartDisplay(); // ✅ Ensures totals update immediately
  showToast(`${item.name} added to cart!`);
}

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartDisplay();
}

function calculateShipping(zip, method) {
  let base = 5;
  if (method === "expedited") base += 3;
  if (method === "express") base += 7;
  if (zip.startsWith("9")) base += 2;
  if (zip.startsWith("0") || zip.startsWith("1")) base -= 1;
  return base;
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





function updateCartDisplay() {
  // 🔄 Always reload cart from localStorage
  cart = JSON.parse(localStorage.getItem("cart")) || [];
  if (!Array.isArray(cart)) {
    console.warn("🛒 Cart data corrupted. Resetting.");
    localStorage.removeItem("cart");
    cart = [];
  }

  console.log("🧾 Cart contents:", cart);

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
    const rawPrice = item.price;
    const price = typeof rawPrice === "string"
      ? parseFloat(rawPrice.replace(/[^0-9.]/g, ""))
      : Number(rawPrice);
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

    // 🗑️ Remove item
    li.querySelector(".trash-icon").onclick = () => {
      cart.splice(index, 1);
      saveCart();
    };

    // 🔢 Quantity controls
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
  const zip = zipInput?.value.trim() || "";
  const method = methodSelect?.value || "standard";
  const shipping = calculateShipping(zip, method);
  const discount = subtotal * promoDiscount;
  const grandTotal = subtotal + tax + shipping - discount;

  console.log("💰 Subtotal:", subtotal);
  console.log("💸 Grand Total:", grandTotal);

  totalDisplay.textContent = subtotal.toFixed(2);
  taxDisplay.textContent = tax.toFixed(2);
  shippingDisplay.textContent = shipping.toFixed(2);
  grandTotalDisplay.textContent = grandTotal.toFixed(2);

  updateCartCount();
  updateDeliveryEstimate();
  renderPayPal(grandTotal.toFixed(2));
}




function renderPayPal(amount) {
  const isCartPage = window.location.pathname.includes("cart.html");
  if (!paypalContainer || !cartList || !isCartPage || cart.length === 0) return;

  let retries = 0;
  paypalContainer.innerHTML = "<p>Loading PayPal checkout...</p>";

  const waitForPayPal = () => {
    if (typeof paypal !== "undefined" && paypal.Buttons && paypalContainer) {
      paypalContainer.innerHTML = "";

      paypal.Buttons({
        enableStandardCardFields: true, // ✅ Ensures full card form with billing fields
        style: {
          layout: 'vertical',
          color: 'gold',
          shape: 'rect',
          label: 'paypal'
        },
        funding: {
          allowed: [paypal.FUNDING.PAYPAL, paypal.FUNDING.CARD], // ✅ Explicitly allow card
          disallowed: []
        },
        onClick: (data, actions) => {
          const requiredFields = ["firstName", "lastName", "address", "city", "state", "zip"];
          for (const id of requiredFields) {
            const input = document.getElementById(id);
            if (!input || !input.value.trim()) {
              alert("Please complete all shipping fields before checkout.");
              return actions.reject();
            }
          }
          return actions.resolve();
        },
        createOrder: (data, actions) => {
          return actions.order.create({
            purchase_units: [{
              amount: { value: amount }
            }]
          });
        },
        onApprove: async (data, actions) => {
          const order = await actions.order.capture();
          const orderId = `BUG-${Date.now()}`;

          const shippingInfo = {
            orderId,
            firstName: document.getElementById("firstName").value,
            lastName: document.getElementById("lastName").value,
            address: document.getElementById("address").value,
            city: document.getElementById("city").value,
            state: document.getElementById("state").value,
            zip: document.getElementById("zip").value,
            deliveryEstimate: deliveryEstimateDisplay?.textContent || "",
            email: order.payer.email_address,
            paypalOrderId: order.id,
            cart: cart
          };

          try {
            await fetch(`${BACKEND_URL}/api/confirm-order`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(shippingInfo)
            });

            localStorage.removeItem("cart");
            cart = [];
            updateCartDisplay();

            if (typeof window.awardStamps === "function") {
              window.awardStamps(parseFloat(amount));
            }

            window.location.href = `confirmation.html?orderId=${orderId}`;
          } catch (err) {
            console.error("❌ Order confirmation failed:", err);
            alert("Something went wrong while confirming your order. Please contact support.");
          }
        }
      }).render("#paypal-button-container");

      // ✅ Ensure container has enough height and visibility
      paypalContainer.style.minHeight = "450px";
      paypalContainer.style.overflow = "visible";
    } else if (retries < 50) {
      retries++;
      setTimeout(waitForPayPal, 100);
    } else {
      paypalContainer.innerHTML = `
        <p style="color:red; text-align:center;">
          PayPal checkout is currently blocked by your browser’s privacy settings.<br>
          Please disable tracking prevention or try a different browser.
        </p>`;
    }
  };

  waitForPayPal();
}
















/*

  // 💌 Loyalty Program Logic

  // 🔧 DOM Elements
  const emailForm = document.getElementById("emailCheckForm");
  const signupForm = document.getElementById("signupForm");
  const loyaltyMessage = document.getElementById("loyaltyMessage");
  const stampContainer = document.getElementById("stampContainer");

  if (emailForm && signupForm && loyaltyMessage && stampContainer) {
    console.log("✅ Loyalty section initialized");

    emailForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("checkEmail").value.trim();
      if (!email) return;

      localStorage.setItem("loyaltyEmail", email);
      document.getElementById("checkEmail").value = email;
      loyaltyMessage.textContent = "Checking loyalty status...";
      console.log("🔍 Checking loyalty status for:", email);

      try {
        const res = await fetch(`${BACKEND_URL}/api/check-loyalty`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email })
        });

        const data = await res.json();

        if (data.exists) {
          loyaltyMessage.innerHTML = `<h4>Welcome, ${data.firstName}!</h4>`;
          renderStamps(data.stamps || 0);
          localStorage.setItem(`stamps_${email}`, data.stamps || 0);
          localStorage.setItem("firstName", data.firstName);
          signupForm.style.display = "none";
          stampContainer.style.display = "flex";
          console.log("✅ Redirecting to welcome-back.html");
          setTimeout(() => {
            window.location.href = "welcome-back.html";
          }, 1000);
        }
      } catch (err) {
        console.error("❌ Loyalty check failed:", err);
        loyaltyMessage.textContent = "Something went wrong. Please try again.";
      }
    });

    document.getElementById("signupButton").addEventListener("click", async () => {
      const firstName = document.getElementById("firstName").value.trim();
      const lastName = document.getElementById("lastName").value.trim();
      const email = document.getElementById("checkEmail").value.trim();

      if (!firstName || !lastName || !email) {
        loyaltyMessage.textContent = "Please fill in all fields.";
        return;
      }

      console.log("📝 Registering loyalty user:", email);
      loyaltyMessage.textContent = "Registering your account…";

      try {
        const res = await fetch(`${BACKEND_URL}/api/register-loyalty`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ firstName, lastName, email })
        });

        const result = await res.json();
        console.log("📬 Registration response:", result);

        if (result.success) {
          loyaltyMessage.innerHTML = `<h4>Welcome, ${firstName}!</h4>`;
          renderStamps(0);
          localStorage.setItem("loyaltyEmail", email);
          localStorage.setItem("firstName", firstName);
          localStorage.setItem(`stamps_${email}`, "0");
          signupForm.style.display = "none";
          stampContainer.style.display = "flex";
          console.log("✅ Redirecting to welcome-new.html");
          setTimeout(() => {
            window.location.href = "welcome-new.html";
          }, 1000);
        } else {
          loyaltyMessage.textContent = result.message || "Registration failed.";
        }
      } catch (err) {
        console.error("❌ Loyalty registration failed:", err);
        loyaltyMessage.textContent = "Something went wrong. Please try again.";
      }
    });

    function renderStamps(count) {
      stampContainer.innerHTML = "";
      for (let i = 0; i < 10; i++) {
        const stamp = document.createElement("span");
        stamp.className = "stamp" + (i < count ? " active" : "");
        stamp.title = i < count ? "Stamp earned!" : "Earn more to unlock";
        stamp.textContent = i < count ? "✓" : "";
        stampContainer.appendChild(stamp);
      }
    }
  } */});