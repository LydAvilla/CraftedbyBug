document.addEventListener("DOMContentLoaded", () => {
  const cartList = document.getElementById("cart-items");
  const totalDisplay = document.getElementById("total");
  const taxDisplay = document.getElementById("tax");
  const shippingDisplay = document.getElementById("shipping");
  const grandTotalDisplay = document.getElementById("grandTotal");
  const cartCount = document.getElementById("cart-count");
  const methodSelect = document.getElementById("shippingMethod");

  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  // 🛒 Add item to cart
  window.addToCart = function (item) {
    const cleanPrice = typeof item.price === "string"
      ? parseFloat(item.price.replace(/[^\d.]/g, ""))
      : Number(item.price);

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
  };

  // 🧮 Update cart count
  function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    if (cartCount) {
      cartCount.textContent = totalItems;
      cartCount.classList.add("updated");
      setTimeout(() => cartCount.classList.remove("updated"), 300);
    }
  }

  // ✨ Toast animation
  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "cart-toast";
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  // 🚚 Calculate shipping based on method
  function calculateShipping(method) {
    switch (method) {
      case "express":
        return 45;
      case "expedited":
        return 20;
      case "standard":
      default:
        return 10;
    }
  }

  // 💰 Update cart display and totals
  function updateCartDisplay() {
    cart = JSON.parse(localStorage.getItem("cart")) || [];
    if (!cartList || !totalDisplay || !taxDisplay || !shippingDisplay || !grandTotalDisplay) return;

    cartList.innerHTML = "";
    let subtotal = 0;

    if (cart.length === 0) {
      cartList.innerHTML = "<li class='cart-empty'>Your cart is empty.</li>";
      [totalDisplay, taxDisplay, shippingDisplay, grandTotalDisplay].forEach(el => el.textContent = "0.00");
      return;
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
        <div class="cart-item-content">
          <strong>${item.name}</strong><br>
          $${price.toFixed(2)} × ${quantity}
          <button class="remove-item" data-index="${index}">Remove</button>
        </div>
      `;

      li.querySelector(".remove-item").onclick = () => {
        cart.splice(index, 1);
        localStorage.setItem("cart", JSON.stringify(cart));
        updateCartDisplay();
        updateCartCount();
      };

      cartList.appendChild(li);
    });

    const tax = subtotal * 0.07;
    const method = methodSelect?.value || "standard";
    const shipping = calculateShipping(method);
    const grandTotal = subtotal + tax + shipping;

    totalDisplay.textContent = subtotal.toFixed(2);
    taxDisplay.textContent = tax.toFixed(2);
    shippingDisplay.textContent = shipping.toFixed(2);
    grandTotalDisplay.textContent = grandTotal.toFixed(2);
  }

  // 🔄 Update totals when shipping method changes
  if (methodSelect) {
    methodSelect.addEventListener("change", updateCartDisplay);
  }

  updateCartCount();
  updateCartDisplay();
});











// 📦 Product Map with image, bundle flags, categories, and seasonal aliases
const productMap = {
  // 📚 Book-ish & Bundles
  cozycorner: { name: "Bookmarks", price: 4.00, image: "bookmark1.png", category: "bookish" },
  sipandread: { name: "Sip & Read Bundle", price: 10.00, image: "images/sipandread-thumb.jpg", isBundle: true, category: "bookish" },
  snowbound: { name: "Snowbound & Storybound Box", price: 28.00, image: "images/snowbound-thumb.jpg", isBundle: true, category: "bookish" },
  buildabundle: { name: "Build-a-Bundle Station", price: 25.00, image: "images/buildabundle-thumb.jpg", isBundle: true, category: "bookish" },
  blinddate: { name: "Blind Date with a Book", price: 20.00, image: "images/blinddate-thumb.jpg", category: "bookish" },

  // 👕 Clothing
  cozyhoodie: { name: "Cozy Bug Hoodie", price: 29.99, image: "images/cozyhoodie-thumb.jpg", category: "clothing" },

  // ❄️ Seasonal Bundles
  wintermug: { name: "Winter Mug Bundle", price: 18.00, image: "images/wintermug-thumb.jpg", isBundle: true, category: "seasonal" },
  snuggleset: { name: "Snuggle Set", price: 42.00, image: "images/snuggleset-thumb.jpg", isBundle: true, category: "seasonal" },
  tumblerbundle: { name: "Winter Tumbler Bundle", price: 36.00, image: "images/tumblerbundle-thumb.jpg", isBundle: true, category: "seasonal" },
  sipscent: { name: "Sip & Scent Bundle", price: 28.00, image: "images/sipscent-thumb.jpg", isBundle: true, category: "seasonal" },
  readingnook: { name: "Winter Reading Nook", price: 48.00, image: "images/readingnook-thumb.jpg", isBundle: true, category: "seasonal" },
  selfcarekit: { name: "Self-Care Sunday Kit", price: 32.00, image: "images/selfcarekit-thumb.jpg", isBundle: true, category: "seasonal" },
  puppycuddles: { name: "Puppy Cuddles", price: 32.00, image: "images/puppycuddles-thumb.jpg", isBundle: true, category: "seasonal" },

  // 🐾 Pet Collection
  petbed: { name: "Handmade Pet Bed", price: 38.00, image: "images/petbed-thumb.jpg", category: "pets" },
  collarleash: { name: "Collar & Leash Set", price: 24.00, image: "images/collarleash-thumb.jpg", category: "pets" },
  horselead: { name: "Horse Lead", price: 30.00, image: "images/horselead-thumb.jpg", category: "pets" },
  saddlestrap: { name: "Saddle Safety Strap", price: 18.00, image: "images/saddlestrap-thumb.jpg", category: "pets" },
  bowlstand: { name: "Custom Wooden Bowl Stand", price: 34.00, image: "images/bowlstand-thumb.jpg", category: "pets" },
  cozypupbundle: { name: "Cozy Pup Bundle", price: 58.00, image: "images/cozypupbundle-thumb.jpg", isBundle: true, category: "pets" },
  dogtag: { name: "Dog Tag", price: 15.00, image: "pets7.png", category: "pets", customizable: true },

  // 🏡 Home Decor
  rusticphotoframe: { name: "Rustic Photo Frame", price: 16.00, image: "images/homedecor1.jpg", category: "homedecor" },
  corkcoasters: { name: "Cork Coaster Set", price: 12.00, image: "images/homedecor2.jpg", category: "homedecor" },
  stoneslabcoasters: { name: "Stone Slab Coasters", price: 18.00, image: "images/homedecor3.jpg", category: "homedecor" },
  welcomesign: { name: "Welcome Sign", price: 22.00, image: "images/homedecor4.jpg", category: "homedecor" },
  cozywallart: { name: "Cozy Wall Art", price: 19.99, image: "images/homedecor5.jpg", category: "homedecor" },

  // 💍 Jewelry
  pawprintnecklace: { name: "Paw Print Necklace", price: 22.00, image: "images/jewelry1.jpg", category: "jewelry" },
  thumbprintnecklace: { name: "Thumbprint Necklace", price: 26.00, image: "images/jewelry2.jpg", category: "jewelry" },
  initialnecklace: { name: "Initial Necklace", price: 20.00, image: "images/jewelry3.jpg", category: "jewelry" },
  ovalcharm: { name: "Custom Oval Charm", price: 28.00, image: "images/jewelry4.jpg", category: "jewelry", customizable: true },
  bugcharmnecklace: { name: "Bug Charm Necklace", price: 24.99, image: "images/jewelry5.jpg", category: "jewelry" },

  // 🔁 Seasonal Aliases
  cozybundle: { ...snuggleset },
  sipandscentbundle: { ...sipscent },
  winterreadingnook: { ...readingnook },
  selfcaresunday: { ...selfcarekit }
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
  "Cozy Pup Bundle": "pets6.html",
  "Dog Tag": "pets7.html"
};