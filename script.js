// =====================================
// ShopEase - Shopping Website
// =====================================

// DOM Elements
const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");

const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");

const resultsCount = document.getElementById("resultsCount");
const emptyMessage = document.getElementById("emptyMessage");

const cartToggle = document.getElementById("cartToggle");
const cartSection = document.getElementById("cartSection");
const closeCart = document.getElementById("closeCart");
const cartOverlay = document.getElementById("cartOverlay");

const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

const checkoutButton = document.getElementById("checkoutButton");


// =====================================
// Application Data
// =====================================

let products = [];

let cart = [];


// Load saved cart
try {
    const savedCart = JSON.parse(localStorage.getItem("shopEaseCart"));

    cart = Array.isArray(savedCart) ? savedCart : [];

    cart = cart.filter(item =>
        Number.isInteger(item.id) &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
    );

} catch (error) {
    cart = [];
}


// =====================================
// Load Products from JSON
// =====================================

async function loadProducts() {

    try {

        const response = await fetch("products.json");

        if (!response.ok) {
            throw new Error("Unable to load products.");
        }

        products = await response.json();

        renderProducts();

        updateCart();

    } catch (error) {

        console.error(error);

        productGrid.innerHTML = `
            <p class="error-message">
                Unable to load products.
                Please run the website using VS Code Live Server.
            </p>
        `;

        resultsCount.textContent = "Products unavailable.";

    }

}


// =====================================
// Display Products
// =====================================

function renderProducts() {

    let filteredProducts = [...products];

    // Search by product name
    const searchText = searchInput.value.toLowerCase().trim();

    if (searchText) {

        filteredProducts = filteredProducts.filter(product =>
            product.name.toLowerCase().includes(searchText)
        );

    }


    // Category Filter
    const selectedCategory = categoryFilter.value;

    if (selectedCategory !== "All") {

        filteredProducts = filteredProducts.filter(product =>
            product.category === selectedCategory
        );

    }


    // Sorting
    const sortValue = sortFilter.value;

    if (sortValue === "low-high") {

        filteredProducts.sort((a, b) => a.price - b.price);

    }

    else if (sortValue === "high-low") {

        filteredProducts.sort((a, b) => b.price - a.price);

    }

    else if (sortValue === "rating") {

        filteredProducts.sort((a, b) => b.rating - a.rating);

    }


    // Update Product Count
    resultsCount.textContent =
        `Showing ${filteredProducts.length} of ${products.length} products`;


    // Empty Product Message
    if (filteredProducts.length === 0) {

        productGrid.innerHTML = "";

        emptyMessage.hidden = false;

        return;

    }

    emptyMessage.hidden = true;


    // Generate Product Cards
    productGrid.innerHTML = filteredProducts.map(product => `

        <div class="product-card">

            <div class="product-image">

                <img
                    src="${product.image}"
                    alt="${product.name}"
                    loading="lazy"
                >

                <span class="rating">
                    ⭐ ${product.rating}
                </span>

            </div>

            <div class="product-details">

                <p class="product-category">
                    ${product.category}
                </p>

                <h3>${product.name}</h3>

                <div class="product-bottom">

                    <span class="product-price">
                        ₹${product.price.toLocaleString("en-IN")}
                    </span>

                    <button
                        class="add-cart"
                        data-id="${product.id}"
                    >
                        + Add to Cart
                    </button>

                </div>

            </div>

        </div>

    `).join("");

}


// =====================================
// Search, Filter and Sort Events
// =====================================

searchInput.addEventListener("input", renderProducts);

searchButton.addEventListener("click", renderProducts);

categoryFilter.addEventListener("change", renderProducts);

sortFilter.addEventListener("change", renderProducts);


// =====================================
// Add Products to Cart
// =====================================

productGrid.addEventListener("click", function(event) {

    const button = event.target.closest(".add-cart");

    if (!button) return;

    const productId = Number(button.dataset.id);

    const existingItem = cart.find(item =>
        item.id === productId
    );

    if (existingItem) {

        existingItem.quantity++;

    } else {

        cart.push({
            id: productId,
            quantity: 1
        });

    }

    updateCart();

    // Button feedback
    const originalText = button.textContent;

    button.textContent = "✓ Added";

    button.disabled = true;

    setTimeout(() => {

        button.textContent = originalText;

        button.disabled = false;

    }, 800);

});


// =====================================
// Update Shopping Cart
// =====================================

function updateCart() {

    // Save cart in LocalStorage
    localStorage.setItem(
        "shopEaseCart",
        JSON.stringify(cart)
    );


    // Calculate item count
    const totalItems = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    cartCount.textContent = totalItems;


    // Calculate total price
    const totalPrice = cart.reduce((total, item) => {

        const product = products.find(p => p.id === item.id);

        return product
            ? total + product.price * item.quantity
            : total;

    }, 0);


    cartTotal.textContent =
        `₹${totalPrice.toLocaleString("en-IN")}`;


    // Display Cart Items
    if (cart.length === 0) {

        cartItems.innerHTML = `
            <p class="cart-empty">
                Your cart is currently empty.
            </p>
        `;

        return;

    }


    cartItems.innerHTML = cart.map(item => {

        const product = products.find(p =>
            p.id === item.id
        );

        if (!product) return "";

        return `

            <div class="cart-item">

                <img
                    src="${product.image}"
                    alt="${product.name}"
                >

                <div class="cart-item-details">

                    <h3>${product.name}</h3>

                    <p>
                        ₹${product.price.toLocaleString("en-IN")}
                    </p>

                    <div class="quantity-controls">

                        <button
                            class="quantity-btn"
                            data-id="${product.id}"
                            data-action="decrease"
                            aria-label="Decrease ${product.name} quantity"
                        >
                            −
                        </button>

                        <span>${item.quantity}</span>

                        <button
                            class="quantity-btn"
                            data-id="${product.id}"
                            data-action="increase"
                            aria-label="Increase ${product.name} quantity"
                        >
                            +
                        </button>

                    </div>

                </div>

                <button
                    class="remove-item"
                    data-id="${product.id}"
                    aria-label="Remove ${product.name} from cart"
                >
                    ✕
                </button>

            </div>

        `;

    }).join("");

}


// =====================================
// Change Quantity and Remove Items
// =====================================

cartItems.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const productId = Number(button.dataset.id);

    const item = cart.find(item =>
        item.id === productId
    );

    if (!item) return;


    // Increase or Decrease Quantity
    if (button.classList.contains("quantity-btn")) {

        const action = button.dataset.action;

        if (action === "increase") {

            item.quantity++;

        }

        else if (action === "decrease") {

            item.quantity--;

            if (item.quantity <= 0) {

                cart = cart.filter(item =>
                    item.id !== productId
                );

            }

        }

    }


    // Remove Product
    if (button.classList.contains("remove-item")) {

        cart = cart.filter(item =>
            item.id !== productId
        );

    }


    updateCart();

});


// =====================================
// Open and Close Cart
// =====================================

function openCart() {

    cartSection.classList.add("active");

    cartOverlay.classList.add("active");

    document.body.classList.add("cart-open");

}

function hideCart() {

    cartSection.classList.remove("active");

    cartOverlay.classList.remove("active");

    document.body.classList.remove("cart-open");

}

cartToggle.addEventListener("click", openCart);

closeCart.addEventListener("click", hideCart);

cartOverlay.addEventListener("click", hideCart);


// =====================================
// Checkout Button
// =====================================

checkoutButton.addEventListener("click", function() {

    if (cart.length === 0) {

        alert("Your shopping cart is empty!");

        return;

    }

    alert(
        "Thank you for shopping with ShopEase! " +
        "This is a demo store, so checkout is not available."
    );

});


// =====================================
// Start Application
// =====================================

loadProducts();