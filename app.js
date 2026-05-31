// Vivaan Boutiques Application Controller

// Google Auth Configuration
const GOOGLE_CLIENT_ID = "191101961504-lc3u5pign09eproq32njao74rok5u6d2.apps.googleusercontent.com";
const AUTHORIZED_ADMINS = [
  "vivaanboutiques@gmail.com",
  "ecepoovarasan@gmail.com"
];

// State Management
let state = {
  products: [],
  cart: [],
  currentCategory: 'all',
  searchQuery: '',
  sortBy: 'featured',
  selectedSize: '',
  activeTab: 'storefront', // 'storefront' or 'admin'
  adminUser: null // Stores authenticated user info
};

// Target WhatsApp number (can be updated by the user)
const WHATSAPP_NUMBER = "919876543210"; // Country code + Number without '+'

// Elements Cache
const elements = {
  productsGrid: document.getElementById('products-grid'),
  categoryBtns: document.querySelectorAll('.tab-btn'),
  searchInput: document.getElementById('search-bar'),
  sortSelect: document.getElementById('sort-select'),
  cartBtn: document.getElementById('cart-btn'),
  cartCount: document.querySelector('.cart-count'),
  cartOverlay: document.getElementById('cart-drawer-overlay'),
  cartDrawer: document.getElementById('cart-drawer'),
  closeCartBtn: document.getElementById('close-drawer-btn'),
  cartItemsContainer: document.getElementById('cart-items-container'),
  cartItemCountText: document.getElementById('cart-item-count-text'),
  cartSubtotal: document.getElementById('cart-subtotal'),
  cartTotal: document.getElementById('cart-total'),
  checkoutBtn: document.getElementById('whatsapp-checkout'),
  
  // Modals
  productModal: document.getElementById('product-detail-modal'),
  modalContent: document.getElementById('modal-product-content'),
  closeModalBtn: document.getElementById('close-modal-btn'),
  
  // Auth Modal
  authModal: document.getElementById('admin-auth-modal'),
  closeAuthModalBtn: document.getElementById('close-auth-modal-btn'),
  
  // Navigation
  navStorefront: document.getElementById('nav-storefront'),
  navAdmin: document.getElementById('nav-admin'),
  storefrontSection: document.getElementById('storefront-section'),
  adminSection: document.getElementById('admin-section'),
  logoLink: document.getElementById('logo-link'),
  
  // Admin Form & Actions
  adminForm: document.getElementById('add-product-form'),
  adminTableBody: document.getElementById('admin-table-body'),
  imageInput: document.getElementById('prod-image-file'),
  imageLinkInput: document.getElementById('prod-image-url'),
  imagePreview: document.getElementById('upload-preview'),
  exportBtn: document.getElementById('export-db-btn'),
  importFileInput: document.getElementById('import-db-file'),
  resetBtn: document.getElementById('reset-db-btn'),
  logoutBtn: document.getElementById('logout-admin-btn'),
  alertContainer: document.getElementById('alert-container')
};

// Initialize Application
document.addEventListener('DOMContentLoaded', async () => {
  setupEventListeners();
  await loadProducts();
  renderStorefront();
  renderAdminTable();
  updateCartCount();
  checkPersistedSession();
});

// Check if admin is already signed in (session persistence)
function checkPersistedSession() {
  const persistedUser = sessionStorage.getItem('vivaan_admin_user');
  if (persistedUser) {
    try {
      state.adminUser = JSON.parse(persistedUser);
    } catch(e) {
      sessionStorage.removeItem('vivaan_admin_user');
    }
  }
}

// Event Listeners setup
function setupEventListeners() {
  // Navigation / SPA routing
  elements.navStorefront.addEventListener('click', (e) => {
    e.preventDefault();
    switchTab('storefront');
  });
  elements.logoLink.addEventListener('click', (e) => {
    e.preventDefault();
    switchTab('storefront');
  });
  elements.navAdmin.addEventListener('click', (e) => {
    e.preventDefault();
    switchTab('admin');
  });

  // Category Filters
  elements.categoryBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.categoryBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.currentCategory = btn.dataset.category;
      renderStorefront();
    });
  });

  // Search & Sort
  elements.searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value.toLowerCase().trim();
    renderStorefront();
  });
  elements.sortSelect.addEventListener('change', (e) => {
    state.sortBy = e.target.value;
    renderStorefront();
  });

  // Cart Sidebar Toggles
  elements.cartBtn.addEventListener('click', () => toggleCart(true));
  elements.closeCartBtn.addEventListener('click', () => toggleCart(false));
  elements.cartOverlay.addEventListener('click', (e) => {
    if (e.target === elements.cartOverlay) toggleCart(false);
  });

  // Product Modal Toggles
  elements.closeModalBtn.addEventListener('click', () => toggleModal(false));
  elements.productModal.addEventListener('click', (e) => {
    if (e.target === elements.productModal) toggleModal(false);
  });

  // Auth Modal Toggles
  elements.closeAuthModalBtn.addEventListener('click', () => toggleAuthModal(false));
  elements.authModal.addEventListener('click', (e) => {
    if (e.target === elements.authModal) toggleAuthModal(false);
  });

  // Admin Image Preview (File Upload)
  elements.imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        elements.imagePreview.src = event.target.result;
        elements.imagePreview.style.display = 'block';
        elements.imageLinkInput.value = ''; // clear url input if file uploaded
      };
      reader.readAsDataURL(file);
    }
  });

  // Admin Image Preview (Url input)
  elements.imageLinkInput.addEventListener('input', (e) => {
    const url = e.target.value.trim();
    if (url) {
      elements.imagePreview.src = url;
      elements.imagePreview.style.display = 'block';
      elements.imageInput.value = ''; // clear file input if URL entered
    } else {
      elements.imagePreview.style.display = 'none';
    }
  });

  // Admin Add Product Form Submit
  elements.adminForm.addEventListener('submit', handleAddProduct);

  // Admin Export/Import/Reset/Logout Buttons
  elements.exportBtn.addEventListener('click', exportDatabase);
  elements.importFileInput.addEventListener('change', importDatabase);
  elements.resetBtn.addEventListener('click', resetDatabase);
  elements.logoutBtn.addEventListener('click', logoutAdmin);

  // Cart Checkout Action
  elements.checkoutBtn.addEventListener('click', sendWhatsAppOrder);

  // Sticky nav effect on scroll
  window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

// Tab Switching (SPA Router)
function switchTab(tabName) {
  if (tabName === 'admin' && !state.adminUser) {
    toggleAuthModal(true);
    return;
  }
  
  state.activeTab = tabName;
  if (tabName === 'storefront') {
    elements.navStorefront.classList.add('active');
    elements.navAdmin.classList.remove('active');
    elements.storefrontSection.style.display = 'block';
    elements.adminSection.style.display = 'none';
    renderStorefront(); // refresh view
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (tabName === 'admin') {
    elements.navStorefront.classList.remove('active');
    elements.navAdmin.classList.add('active');
    elements.storefrontSection.style.display = 'none';
    elements.adminSection.style.display = 'block';
    renderAdminTable(); // refresh view
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

// Google Sign-In Authentication Flow
function toggleAuthModal(open) {
  if (open) {
    elements.authModal.classList.add('active');
    initializeGoogleSignIn();
  } else {
    elements.authModal.classList.remove('active');
  }
}

function initializeGoogleSignIn() {
  if (typeof google === 'undefined') {
    console.error("Google Client SDK not loaded.");
    return;
  }

  if (GOOGLE_CLIENT_ID === "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com") {
    // Fallback: If client id is not updated, run a simulated login for localhost testing
    const bypassSimulated = confirm("Google Authentication: No Google Client ID configured yet.\n\nWould you like to simulate a secure login with 'vivaanboutiques@gmail.com' for testing purposes?");
    if (bypassSimulated) {
      const simulatedPayload = {
        email: "vivaanboutiques@gmail.com",
        name: "Vivaan Admin Demo"
      };
      state.adminUser = simulatedPayload;
      sessionStorage.setItem('vivaan_admin_user', JSON.stringify(simulatedPayload));
      toggleAuthModal(false);
      switchTab('admin');
      showAlert(`Authenticated successfully as ${simulatedPayload.email}! (Simulated Mode)`, 'success');
    } else {
      toggleAuthModal(false);
    }
    return;
  }

  google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: handleCredentialResponse
  });

  google.accounts.id.renderButton(
    document.getElementById("google-signin-button"),
    { theme: "outline", size: "large", text: "signin_with" }
  );
}

// Handle Google callback redirect
function handleCredentialResponse(response) {
  try {
    const payload = parseJwt(response.credential);
    const email = payload.email.toLowerCase().trim();
    
    // Check if email matches allowed administrators
    const isAllowed = AUTHORIZED_ADMINS.some(adminEmail => adminEmail.toLowerCase().trim() === email);
    
    if (isAllowed) {
      state.adminUser = payload;
      sessionStorage.setItem('vivaan_admin_user', JSON.stringify(payload));
      toggleAuthModal(false);
      switchTab('admin');
      showAlert(`Welcome back, ${payload.name}!`, 'success');
    } else {
      showAlert(`Access Denied: ${payload.email} is not authorized to access the Admin Panel.`, 'error');
    }
  } catch(error) {
    console.error("Error authenticating credential:", error);
    showAlert('Google login failed. Please try again.', 'error');
  }
}

// Decode Google JWT payload client-side
function parseJwt(token) {
  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
  }).join(''));
  return JSON.parse(jsonPayload);
}

// Admin Logout
function logoutAdmin() {
  state.adminUser = null;
  sessionStorage.removeItem('vivaan_admin_user');
  switchTab('storefront');
  showAlert('Logged out from Admin Session successfully.', 'success');
}

// Load Products
async function loadProducts() {
  const localData = localStorage.getItem('vivaan_products');
  if (localData) {
    try {
      state.products = JSON.parse(localData);
      return;
    } catch (e) {
      console.error("Error loading products from local storage, fallback to defaults.", e);
    }
  }

  // Fallback / First-load: fetch default database
  try {
    const response = await fetch('products.json');
    if (response.ok) {
      state.products = await response.json();
      saveProductsToLocal();
    } else {
      showAlert('Could not load default catalog. Please import a database or add products manually.', 'error');
    }
  } catch (error) {
    console.error("Error fetching default products: ", error);
    showAlert('Error connecting to default catalog.', 'error');
  }
}

function saveProductsToLocal() {
  localStorage.setItem('vivaan_products', JSON.stringify(state.products));
}

// Render Products Grid on Storefront
function renderStorefront() {
  // Clear Grid
  elements.productsGrid.innerHTML = '';

  // Filter products
  let filtered = state.products.filter(product => {
    // Category Filter
    const matchCategory = state.currentCategory === 'all' || product.category.toLowerCase() === state.currentCategory.toLowerCase();
    
    // Search Query Filter
    const matchSearch = product.name.toLowerCase().includes(state.searchQuery) ||
                        product.description.toLowerCase().includes(state.searchQuery) ||
                        product.tags.some(tag => tag.toLowerCase().includes(state.searchQuery));
                        
    return matchCategory && matchSearch;
  });

  // Sort products
  if (state.sortBy === 'price-low') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (state.sortBy === 'price-high') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (state.sortBy === 'name') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  // Check if empty
  if (filtered.length === 0) {
    elements.productsGrid.innerHTML = `
      <div class="no-products">
        <i class="ri-search-line"></i>
        <h3>No Products Found</h3>
        <p>Try adjustments to filters or search term, or add products in the admin panel.</p>
      </div>
    `;
    return;
  }

  // Render cards
  filtered.forEach(product => {
    const productCard = document.createElement('div');
    productCard.className = 'product-card';
    productCard.innerHTML = `
      <span class="product-badge">${product.category}</span>
      <div class="product-card-img-container" onclick="openProductDetail('${product.id}')">
        <img src="${product.image || 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&q=80&w=800'}" alt="${product.name}">
      </div>
      <div class="product-card-content">
        <div class="product-card-category">${product.tags.join(' • ')}</div>
        <h3 class="product-card-title" onclick="openProductDetail('${product.id}')">${product.name}</h3>
        <p class="product-card-description">${product.description}</p>
        <div class="product-card-footer">
          <span class="product-card-price">₹${product.price.toLocaleString('en-IN')}</span>
          <button class="add-cart-btn" onclick="quickAddToCart('${product.id}')">
            <i class="ri-shopping-bag-line"></i> Add
          </button>
        </div>
      </div>
    `;
    elements.productsGrid.appendChild(productCard);
  });
}

// Toggle Cart Sidebar Drawer
function toggleCart(open) {
  if (open) {
    elements.cartOverlay.classList.add('active');
    renderCart();
  } else {
    elements.cartOverlay.classList.remove('active');
  }
}

// Quick Add to Cart (uses first available size)
function quickAddToCart(productId) {
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  const defaultSize = product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'Free Size';
  addToCart(productId, defaultSize);
  showAlert(`Added "${product.name}" to cart!`, 'success');
}

// Add Item to Cart
function addToCart(productId, size, quantity = 1) {
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  const cartItemIndex = state.cart.findIndex(item => item.id === productId && item.size === size);

  if (cartItemIndex > -1) {
    state.cart[cartItemIndex].quantity += quantity;
  } else {
    state.cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      size: size,
      quantity: quantity
    });
  }

  updateCartCount();
  renderCart();
}

// Update Cart Navigation Bubble Count
function updateCartCount() {
  const count = state.cart.reduce((total, item) => total + item.quantity, 0);
  elements.cartCount.innerText = count;
  elements.cartItemCountText.innerText = `(${count} items)`;
}

// Render Cart Items
function renderCart() {
  elements.cartItemsContainer.innerHTML = '';
  
  if (state.cart.length === 0) {
    elements.cartItemsContainer.innerHTML = `
      <div class="cart-empty">
        <i class="ri-shopping-cart-2-line"></i>
        <p>Your shopping bag is empty.</p>
        <button class="btn-primary" style="margin-top: 15px; padding: 8px 16px; font-size: 11px;" onclick="toggleCart(false)">Browse Products</button>
      </div>
    `;
    elements.cartSubtotal.innerText = "₹0";
    elements.cartTotal.innerText = "₹0";
    elements.checkoutBtn.disabled = true;
    elements.checkoutBtn.style.opacity = '0.5';
    return;
  }

  elements.checkoutBtn.disabled = false;
  elements.checkoutBtn.style.opacity = '1';

  let subtotal = 0;

  state.cart.forEach((item, index) => {
    const itemTotal = item.price * item.quantity;
    subtotal += itemTotal;

    const itemEl = document.createElement('div');
    itemEl.className = 'cart-item';
    itemEl.innerHTML = `
      <img src="${item.image}" alt="${item.name}" class="cart-item-img">
      <div class="cart-item-details">
        <h4 class="cart-item-title">${item.name}</h4>
        <div class="cart-item-meta">Size: ${item.size}</div>
        <div class="cart-item-price">₹${item.price.toLocaleString('en-IN')}</div>
        <div class="cart-item-qty-selector">
          <button class="qty-btn" onclick="updateCartQty(${index}, -1)">-</button>
          <span class="qty-val">${item.quantity}</span>
          <button class="qty-btn" onclick="updateCartQty(${index}, 1)">+</button>
        </div>
      </div>
      <button class="remove-cart-item" onclick="removeCartItem(${index})">
        <i class="ri-close-line"></i>
      </button>
    `;
    elements.cartItemsContainer.appendChild(itemEl);
  });

  elements.cartSubtotal.innerText = `₹${subtotal.toLocaleString('en-IN')}`;
  elements.cartTotal.innerText = `₹${subtotal.toLocaleString('en-IN')}`;
}

// Modify Cart Quantities
function updateCartQty(index, change) {
  state.cart[index].quantity += change;
  if (state.cart[index].quantity <= 0) {
    state.cart.splice(index, 1);
  }
  updateCartCount();
  renderCart();
}

// Remove Item from Cart
function removeCartItem(index) {
  state.cart.splice(index, 1);
  updateCartCount();
  renderCart();
}

// Product Details Modal
function openProductDetail(productId) {
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  state.selectedSize = product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'Free Size';

  let sizeSelectors = '';
  if (product.sizes && product.sizes.length > 0) {
    sizeSelectors = product.sizes.map((size, idx) => `
      <button class="size-pill ${idx === 0 ? 'active' : ''}" onclick="selectSize(this, '${size}')">${size}</button>
    `).join('');
  } else {
    sizeSelectors = `<button class="size-pill active">Free Size</button>`;
  }

  elements.modalContent.innerHTML = `
    <div class="product-detail-layout">
      <img src="${product.image || 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&q=80&w=800'}" alt="${product.name}" class="product-detail-img">
      <div class="product-detail-info">
        <div class="detail-category">${product.category.toUpperCase()} • ${product.tags.join(', ')}</div>
        <h2 class="detail-title">${product.name}</h2>
        <div class="detail-price">₹${product.price.toLocaleString('en-IN')}</div>
        <p class="detail-desc">${product.description}</p>
        
        <div class="detail-size-section">
          <span class="detail-size-label">Select Size</span>
          <div class="size-selector-group">
            ${sizeSelectors}
          </div>
        </div>
        
        <div class="detail-actions">
          <button class="btn-primary" style="flex-grow: 1;" onclick="addDetailToCart('${product.id}')">
            <i class="ri-shopping-bag-line"></i> Add to Bag
          </button>
          <button class="btn-primary" style="background-color: #25d366; border-color: #25d366; color: white;" onclick="orderDirectWhatsApp('${product.id}')">
            <i class="ri-whatsapp-line"></i> Buy Now
          </button>
        </div>
      </div>
    </div>
  `;

  toggleModal(true);
}

function selectSize(btnElement, size) {
  document.querySelectorAll('.size-pill').forEach(b => b.classList.remove('active'));
  btnElement.classList.add('active');
  state.selectedSize = size;
}

function addDetailToCart(productId) {
  addToCart(productId, state.selectedSize);
  toggleModal(false);
  toggleCart(true);
}

// Modal control
function toggleModal(open) {
  if (open) {
    elements.productModal.classList.add('active');
  } else {
    elements.productModal.classList.remove('active');
  }
}

// Generate order message and send to WhatsApp
function sendWhatsAppOrder() {
  if (state.cart.length === 0) return;

  let message = `*NEW ORDER - VIVAAN BOUTIQUES*\n`;
  message += `===============================\n\n`;

  let total = 0;
  state.cart.forEach((item, index) => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;
    message += `${index + 1}. *${item.name}*\n`;
    message += `   Size: *${item.size}* | Qty: *${item.quantity}*\n`;
    message += `   Price: ₹${item.price.toLocaleString('en-IN')} each | Total: ₹${itemTotal.toLocaleString('en-IN')}\n\n`;
  });

  message += `===============================\n`;
  message += `*Total Order Value: ₹${total.toLocaleString('en-IN')}*\n\n`;
  message += `Please confirm my order details and share payment options. Thank you!`;

  const encodedMsg = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMsg}`;
  
  window.open(whatsappUrl, '_blank');
}

function orderDirectWhatsApp(productId) {
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  const size = state.selectedSize || 'Free Size';
  let message = `*INQUIRY - VIVAAN BOUTIQUES*\n`;
  message += `===============================\n\n`;
  message += `Hi, I am interested in purchasing this product:\n\n`;
  message += `*Product Name:* ${product.name}\n`;
  message += `*Category:* ${product.category.toUpperCase()}\n`;
  message += `*Selected Size:* ${size}\n`;
  message += `*Price:* ₹${product.price.toLocaleString('en-IN')}\n\n`;
  message += `Is this item currently available? Thank you!`;

  const encodedMsg = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMsg}`;
  
  window.open(whatsappUrl, '_blank');
}

// ADMIN DASHBOARD MODULE
function renderAdminTable() {
  elements.adminTableBody.innerHTML = '';
  
  if (state.products.length === 0) {
    elements.adminTableBody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align: center; color: var(--gray-600); padding: 30px;">
          No products inside database. Add products using the form.
        </td>
      </tr>
    `;
    return;
  }

  state.products.forEach(product => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>
        <div class="admin-prod-cell">
          <img src="${product.image || 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&q=80&w=800'}" alt="${product.name}">
          <div>
            <div class="admin-prod-name">${product.name}</div>
            <div class="admin-prod-cat">${product.category}</div>
          </div>
        </div>
      </td>
      <td>${product.sizes.join(', ') || 'None'}</td>
      <td>₹${product.price.toLocaleString('en-IN')}</td>
      <td style="text-align: center;">
        <button class="delete-prod-btn" onclick="deleteProduct('${product.id}')" title="Delete Product">
          <i class="ri-delete-bin-line"></i>
        </button>
      </td>
    `;
    elements.adminTableBody.appendChild(row);
  });
}

// Delete Product
window.deleteProduct = function(productId) {
  const productIndex = state.products.findIndex(p => p.id === productId);
  if (productIndex === -1) return;

  const confirmed = confirm(`Are you sure you want to delete "${state.products[productIndex].name}"?`);
  if (!confirmed) return;

  const deletedName = state.products[productIndex].name;
  state.products.splice(productIndex, 1);
  
  saveProductsToLocal();
  renderAdminTable();
  renderStorefront();
  showAlert(`Deleted "${deletedName}" successfully!`, 'success');
};

// Add Product handler
function handleAddProduct(e) {
  e.preventDefault();

  const name = document.getElementById('prod-name').value.trim();
  const description = document.getElementById('prod-desc').value.trim();
  const category = document.getElementById('prod-cat').value;
  const price = parseFloat(document.getElementById('prod-price').value);
  
  // Extract Tags
  const tagsStr = document.getElementById('prod-tags').value.trim();
  const tags = tagsStr ? tagsStr.split(',').map(tag => tag.trim()) : [category.toUpperCase()];

  // Extract Sizes
  const sizeCheckboxes = document.querySelectorAll('.size-checkbox:checked');
  const sizes = Array.from(sizeCheckboxes).map(cb => cb.value);

  if (!name || isNaN(price)) {
    showAlert('Please fill in all required fields.', 'error');
    return;
  }

  if (sizes.length === 0) {
    showAlert('Please select at least one available size.', 'error');
    return;
  }

  // Get Image (base64 from preview or URL link)
  let image = elements.imagePreview.src;
  if (!image || elements.imagePreview.style.display === 'none') {
    image = 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&q=80&w=800'; // fallback
  }

  const newProduct = {
    id: 'prod_' + Date.now(),
    name,
    description,
    category,
    price,
    sizes,
    image,
    tags
  };

  state.products.unshift(newProduct); // add to top of products array
  saveProductsToLocal();
  renderAdminTable();
  showAlert(`Added product "${name}" successfully!`, 'success');

  // Reset form and UI
  elements.adminForm.reset();
  elements.imagePreview.style.display = 'none';
  elements.imagePreview.src = '';
}

// Database JSON actions
function exportDatabase() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state.products, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", "products.json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
  showAlert('Database configuration exported successfully as products.json!', 'success');
}

async function importDatabase(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(event) {
    try {
      const parsedData = JSON.parse(event.target.result);
      if (Array.isArray(parsedData)) {
        state.products = parsedData;
        saveProductsToLocal();
        renderAdminTable();
        showAlert('Product catalog imported successfully!', 'success');
      } else {
        showAlert('Import failed: JSON file must contain a product array.', 'error');
      }
    } catch (err) {
      console.error(err);
      showAlert('Import failed: Invalid JSON structure.', 'error');
    }
  };
  reader.readAsText(file);
  elements.importFileInput.value = ''; // Reset input element
}

async function resetDatabase() {
  const confirmed = confirm('Are you sure you want to restore the product catalog to the default preset items? Any custom products added will be overwritten.');
  if (!confirmed) return;

  try {
    const response = await fetch('products.json');
    if (response.ok) {
      state.products = await response.json();
      saveProductsToLocal();
      renderAdminTable();
      showAlert('Database successfully reset to standard presets!', 'success');
    } else {
      showAlert('Error reloading default catalog preset.', 'error');
    }
  } catch (err) {
    console.error(err);
    showAlert('Error resetting database catalog.', 'error');
  }
}

// Alerts / Feedback System
function showAlert(message, type = 'success') {
  // Clear any existing alerts
  elements.alertContainer.innerHTML = '';
  
  const alertEl = document.createElement('div');
  alertEl.className = `alert-banner alert-banner-${type}`;
  alertEl.innerHTML = `
    <span>${message}</span>
    <button class="close-alert" onclick="this.parentElement.remove()"><i class="ri-close-fill"></i></button>
  `;

  elements.alertContainer.appendChild(alertEl);

  // Auto-remove alert after 4 seconds
  setTimeout(() => {
    alertEl.remove();
  }, 4000);
}
