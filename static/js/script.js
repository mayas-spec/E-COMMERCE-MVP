// Global variables
let cart = [];
let currentProduct = window.productData;

// DOM Elements
const cartSidebar = document.getElementById("cartSidebar");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const successMessage = document.getElementById("successMessage");
const quantityInput = document.getElementById("quantity");
const mainImage = document.getElementById("mainImage");

// Initialize the page
document.addEventListener("DOMContentLoaded", function () {
  loadCartFromServer();
  setupEventListeners();
  setupImageZoom();
});

// Setup event listeners
function setupEventListeners() {
  // Color option selection
  document.querySelectorAll(".color-option").forEach((button) => {
    button.addEventListener("click", function () {
      selectColor(this);
    });
  });

  // Size option selection
  document.querySelectorAll(".size-option").forEach((button) => {
    button.addEventListener("click", function () {
      selectSize(this);
    });
  });

  // Quantity input change
  quantityInput.addEventListener("change", function () {
    currentProduct.quantity = parseInt(this.value) || 1;
  });
}

// Select color
function selectColor(element) {
  document
    .querySelectorAll(".color-option")
    .forEach((btn) => btn.classList.remove("active"));
  element.classList.add("active");
  currentProduct.selectedColor = element.dataset.color;
}

// Select size
function selectSize(element) {
  document
    .querySelectorAll(".size-option")
    .forEach((btn) => btn.classList.remove("active"));
  element.classList.add("active");
  currentProduct.selectedSize = element.dataset.size;
}

// Toggle cart sidebar
function toggleCart() {
  cartSidebar.classList.toggle("open");
}

// Change main product image
function changeMainImage(thumbnail) {
  document.querySelectorAll(".thumbnail").forEach((thumb) => {
    thumb.classList.remove("active");
  });

  thumbnail.classList.add("active");

  const newImageSrc = thumbnail.src.replace("w=100", "w=500");
  mainImage.src = newImageSrc;
  mainImage.alt = thumbnail.alt;
}

// Change quantity
function changeQuantity(change) {
  const currentQuantity = parseInt(quantityInput.value) || 1;
  const newQuantity = currentQuantity + change;

  if (newQuantity >= 1 && newQuantity <= 10) {
    quantityInput.value = newQuantity;
    currentProduct.quantity = newQuantity;
  }
}

// Add product to cart (using Flask API)
async function addToCart() {
  const selectedColor =
    document.querySelector(".color-option.active")?.dataset.color ||
    currentProduct.colors[0];
  const selectedSize =
    document.querySelector(".size-option.active")?.dataset.size ||
    currentProduct.sizes[0];
  const quantity = parseInt(quantityInput.value) || 1;

  const cartItem = {
    product_id: currentProduct.id,
    name: currentProduct.name,
    price: currentProduct.price,
    color: selectedColor,
    size: selectedSize,
    quantity: quantity,
  };

  try {
    const response = await fetch("/api/cart/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(cartItem),
    });

    const result = await response.json();

    if (response.ok) {
      showSuccessMessage(result.message);
      loadCartFromServer();
      cartSidebar.classList.add("open");
    } else {
      showSuccessMessage(result.error || "Error adding item to cart", "error");
    }
  } catch (error) {
    console.error("Error adding to cart:", error);
    showSuccessMessage("Error adding item to cart", "error");
  }
}

// Load cart from server
async function loadCartFromServer() {
  try {
    const response = await fetch("/api/cart");
    const data = await response.json();

    cart = data.cart;
    updateCartDisplay(data);
  } catch (error) {
    console.error("Error loading cart:", error);
  }
}

// Update cart display
function updateCartDisplay(data = null) {
  if (!data) {
    // If no data provided, calculate from local cart
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const total = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    data = { count: totalItems, total: total, cart: cart };
  }

  // Update cart count
  cartCount.textContent = data.count;

  // Update cart items
  if (data.cart.length === 0) {
    cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
  } else {
    cartItems.innerHTML = data.cart
      .map(
        (item) => `
            <div class="cart-item" data-id="${item.id}">
                <img src="${item.image}" alt="${
          item.name
        }" class="cart-item-image">
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-options">Color: ${
                      item.color
                    }, Size: ${item.size}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                </div>
                <div class="cart-item-quantity">
                    <button onclick="updateCartItemQuantity(${item.id}, ${
          item.quantity - 1
        })">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateCartItemQuantity(${item.id}, ${
          item.quantity + 1
        })">+</button>
                </div>
                <button class="remove-item" onclick="removeFromCart(${
                  item.id
                })">Remove</button>
            </div>
        `
      )
      .join("");
  }

  // Update total
  cartTotal.textContent = data.total.toFixed(2);
}

// Update cart item quantity (using Flask API)
async function updateCartItemQuantity(itemId, newQuantity) {
  if (newQuantity < 1) {
    removeFromCart(itemId);
    return;
  }

  try {
    const response = await fetch("/api/cart/update", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        item_id: itemId,
        quantity: newQuantity,
      }),
    });

    if (response.ok) {
      loadCartFromServer();
    }
  } catch (error) {
    console.error("Error updating cart:", error);
  }
}

// Remove item from cart (using Flask API)
async function removeFromCart(itemId) {
  try {
    const response = await fetch("/api/cart/remove", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        item_id: itemId,
      }),
    });

    if (response.ok) {
      loadCartFromServer();
    }
  } catch (error) {
    console.error("Error removing from cart:", error);
  }
}

// Toggle wishlist (using Flask API)
async function toggleWishlist() {
  try {
    const response = await fetch("/api/wishlist/toggle", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        product_id: currentProduct.id,
      }),
    });

    const result = await response.json();

    if (response.ok) {
      const wishlistBtn = document.querySelector(".wishlist-btn");
      const icon = wishlistBtn.querySelector("i");

      if (result.in_wishlist) {
        wishlistBtn.classList.add("active");
        icon.className = "fas fa-heart";
      } else {
        wishlistBtn.classList.remove("active");
        icon.className = "far fa-heart";
      }

      showSuccessMessage(result.message);
    }
  } catch (error) {
    console.error("Error toggling wishlist:", error);
  }
}

// Show success message
function showSuccessMessage(
  message = "Item added to cart successfully!",
  type = "success"
) {
  const messageElement = successMessage.querySelector("span");
  messageElement.textContent = message;

  // Change color based on type
  if (type === "error") {
    successMessage.style.background = "#dc2626";
  } else {
    successMessage.style.background = "#059669";
  }

  successMessage.classList.add("show");

  setTimeout(() => {
    successMessage.classList.remove("show");
  }, 3000);
}

// Tab functionality
function showTab(tabName) {
  // Remove active class from all tab buttons and panels
  document
    .querySelectorAll(".tab-button")
    .forEach((btn) => btn.classList.remove("active"));
  document
    .querySelectorAll(".tab-panel")
    .forEach((panel) => panel.classList.remove("active"));

  // Add active class to clicked button and corresponding panel
  event.target.classList.add("active");
  document.getElementById(tabName).classList.add("active");
}

// Checkout function (using Flask API)
async function checkout() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Simple checkout confirmation
  if (
    confirm(
      `Proceed to checkout?\n\nItems: ${itemCount}\nTotal: $${total.toFixed(2)}`
    )
  ) {
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (response.ok) {
        cart = [];
        updateCartDisplay({ cart: [], total: 0, count: 0 });
        toggleCart();
        showSuccessMessage(result.message);

        // Show order details (in a real app, this would redirect to order confirmation page)
        console.log("Order placed:", result.order);
      } else {
        showSuccessMessage(result.error || "Checkout failed", "error");
      }
    } catch (error) {
      console.error("Error during checkout:", error);
      showSuccessMessage("Checkout failed. Please try again.", "error");
    }
  }
}

// Image zoom effect
function setupImageZoom() {
  const mainImageContainer = document.querySelector(".main-image");
  const zoomElement = document.getElementById("imageZoom");

  if (!mainImageContainer || !zoomElement) return;

  mainImageContainer.addEventListener("mousemove", function (e) {
    const rect = this.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const xPercent = (x / rect.width) * 100;
    const yPercent = (y / rect.height) * 100;

    zoomElement.style.backgroundImage = `url(${mainImage.src})`;
    zoomElement.style.backgroundPosition = `${xPercent}% ${yPercent}%`;
    zoomElement.style.display = "block";
  });

  mainImageContainer.addEventListener("mouseleave", function () {
    zoomElement.style.display = "none";
  });
}

// Close cart when clicking outside
document.addEventListener("click", function (event) {
  if (
    !cartSidebar.contains(event.target) &&
    !event.target.closest(".cart-icon") &&
    cartSidebar.classList.contains("open")
  ) {
    toggleCart();
  }
});

// Keyboard navigation
document.addEventListener("keydown", function (event) {
  // Close cart with Escape key
  if (event.key === "Escape" && cartSidebar.classList.contains("open")) {
    toggleCart();
  }

  // Quick add to cart with Ctrl+Enter
  if (event.ctrlKey && event.key === "Enter") {
    addToCart();
  }

  // Product image gallery navigation
  const thumbnails = document.querySelectorAll(".thumbnail");
  const activeThumbnail = document.querySelector(".thumbnail.active");
  let currentIndex = Array.from(thumbnails).indexOf(activeThumbnail);

  if (event.key === "ArrowLeft" && currentIndex > 0) {
    changeMainImage(thumbnails[currentIndex - 1]);
  } else if (
    event.key === "ArrowRight" &&
    currentIndex < thumbnails.length - 1
  ) {
    changeMainImage(thumbnails[currentIndex + 1]);
  }
});

// Initialize default selections
document.addEventListener("DOMContentLoaded", function () {
  // Set default color and size if not already set
  if (!currentProduct.selectedColor) {
    currentProduct.selectedColor = currentProduct.colors[0];
  }
  if (!currentProduct.selectedSize) {
    currentProduct.selectedSize =
      currentProduct.sizes[Math.floor(currentProduct.sizes.length / 2)]; // Middle size
  }
});
