// ============================================
// SAMPLE GADGET - Main JavaScript
// ============================================

// ============================================
// CART MANAGEMENT
// ============================================
const Cart = {
  items: JSON.parse(localStorage.getItem('cart')) || [],
  
  add(product) {
    const existingItem = this.items.find(item => item.id === product.id);
    if (existingItem) {
      existingItem.quantity += product.quantity || 1;
    } else {
      this.items.push({
        ...product,
        quantity: product.quantity || 1
      });
    }
    this.save();
    this.updateUI();
    showToast('Produk ditambahkan ke keranjang!', 'success');
  },
  
  remove(productId) {
    this.items = this.items.filter(item => item.id !== productId);
    this.save();
    this.updateUI();
    this.renderCartItems();
  },
  
  updateQuantity(productId, quantity) {
    const item = this.items.find(item => item.id === productId);
    if (item) {
      item.quantity = Math.max(1, quantity);
      this.save();
      this.updateUI();
      this.renderCartItems();
    }
  },
  
  getTotal() {
    return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  },
  
  getCount() {
    return this.items.reduce((count, item) => count + item.quantity, 0);
  },
  
  save() {
    localStorage.setItem('cart', JSON.stringify(this.items));
  },
  
  updateUI() {
    const countElements = document.querySelectorAll('.cart-count');
    countElements.forEach(el => {
      el.textContent = this.getCount();
      el.style.display = this.getCount() > 0 ? 'flex' : 'none';
    });
  },
  
  renderCartItems() {
    const cartBody = document.querySelector('.cart-body');
    if (!cartBody) return;
    
    if (this.items.length === 0) {
      cartBody.innerHTML = `
        <div class="cart-empty">
          <i class="fas fa-shopping-cart"></i>
          <p>Tidak ada produk di keranjang.</p>
          <a href="katalog.html" class="btn btn-primary" style="margin-top: 20px;">Kembali ke toko</a>
        </div>
      `;
    } else {
      cartBody.innerHTML = this.items.map(item => `
        <div class="cart-item" data-id="${item.id}">
          <div class="cart-item-image">
            <img src="${item.image}" alt="${item.name}">
          </div>
          <div class="cart-item-info">
            <h4 class="cart-item-title">${item.name}</h4>
            <p class="cart-item-price">${formatPrice(item.price)}</p>
            <div class="cart-item-qty">
              <button class="qty-btn qty-minus" onclick="Cart.updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
              <span>${item.quantity}</span>
              <button class="qty-btn qty-plus" onclick="Cart.updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
            </div>
          </div>
          <button class="cart-item-remove" onclick="Cart.remove(${item.id})">
            <i class="fas fa-times"></i>
          </button>
        </div>
      `).join('');
    }
    
    // Update total
    const cartTotal = document.querySelector('.cart-footer .cart-total span:last-child');
    if (cartTotal) {
      cartTotal.textContent = formatPrice(this.getTotal());
    }
  }
};

// ============================================
// UTILITY FUNCTIONS
// ============================================
function formatPrice(price) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price);
}

function showToast(message, type = 'info') {
  const existingToast = document.querySelector('.toast');
  if (existingToast) {
    existingToast.remove();
  }
  
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => toast.classList.add('show'), 100);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ============================================
// HERO SLIDER
// ============================================
const Slider = {
  currentSlide: 0,
  slides: null,
  container: null,
  dots: null,
  autoPlayInterval: null,
  
  init() {
    this.container = document.querySelector('.slider-container');
    this.slides = document.querySelectorAll('.slide');
    this.dots = document.querySelectorAll('.dot');
    
    if (!this.container || !this.slides.length) return;
    
    // Auto play
    this.startAutoPlay();
    
    // Pause on hover
    const slider = document.querySelector('.hero-slider');
    if (slider) {
      slider.addEventListener('mouseenter', () => this.stopAutoPlay());
      slider.addEventListener('mouseleave', () => this.startAutoPlay());
    }
    
    // Navigation buttons
    const prevBtn = document.querySelector('.slider-prev');
    const nextBtn = document.querySelector('.slider-next');
    
    if (prevBtn) prevBtn.addEventListener('click', () => this.prev());
    if (nextBtn) nextBtn.addEventListener('click', () => this.next());
    
    // Dots
    this.dots.forEach((dot, index) => {
      dot.addEventListener('click', () => this.goTo(index));
    });
  },
  
  goTo(index) {
    this.currentSlide = index;
    if (this.currentSlide >= this.slides.length) this.currentSlide = 0;
    if (this.currentSlide < 0) this.currentSlide = this.slides.length - 1;
    
    this.container.style.transform = `translateX(-${this.currentSlide * 100}%)`;
    
    this.dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === this.currentSlide);
    });
  },
  
  next() {
    this.goTo(this.currentSlide + 1);
  },
  
  prev() {
    this.goTo(this.currentSlide - 1);
  },
  
  startAutoPlay() {
    this.autoPlayInterval = setInterval(() => this.next(), 5000);
  },
  
  stopAutoPlay() {
    clearInterval(this.autoPlayInterval);
  }
};

// ============================================
// CART SIDEBAR
// ============================================
function toggleCart() {
  const cartSidebar = document.querySelector('.cart-sidebar');
  const cartOverlay = document.querySelector('.cart-overlay');
  
  if (cartSidebar && cartOverlay) {
    cartSidebar.classList.toggle('active');
    cartOverlay.classList.toggle('active');
    document.body.style.overflow = cartSidebar.classList.contains('active') ? 'hidden' : '';
    Cart.renderCartItems();
  }
}

// ============================================
// AUTH MODAL
// ============================================
function toggleAuthModal(show = true) {
  const modal = document.querySelector('.modal-overlay');
  if (modal) {
    modal.classList.toggle('active', show);
    document.body.style.overflow = show ? 'hidden' : '';
  }
}

function switchAuthTab(tab) {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const tabs = document.querySelectorAll('.auth-tab');
  
  tabs.forEach(t => t.classList.remove('active'));
  event.target.classList.add('active');
  
  if (tab === 'login') {
    if (loginForm) loginForm.style.display = 'block';
    if (registerForm) registerForm.style.display = 'none';
  } else {
    if (loginForm) loginForm.style.display = 'none';
    if (registerForm) registerForm.style.display = 'block';
  }
}

// ============================================
// WHATSAPP WIDGET
// ============================================
function toggleWhatsApp() {
  const widget = document.querySelector('.whatsapp-widget');
  if (widget) {
    widget.classList.toggle('active');
  }
}

// ============================================
// PRODUCT FUNCTIONS
// ============================================
function addToCart(id, name, price, image) {
  Cart.add({ id, name, price, image });
}

function quickView(productId) {
  // Implement quick view modal
  window.location.href = `product.html?id=${productId}`;
}

function addToWishlist(productId) {
  showToast('Produk ditambahkan ke wishlist!', 'success');
}

// ============================================
// QUANTITY SELECTOR
// ============================================
function updateQuantity(change) {
  const input = document.querySelector('.quantity-input input');
  if (input) {
    let value = parseInt(input.value) || 1;
    value = Math.max(1, value + change);
    input.value = value;
  }
}

// ============================================
// PRODUCT TABS
// ============================================
function switchTab(tabId) {
  const tabs = document.querySelectorAll('.tab-btn');
  const contents = document.querySelectorAll('.tab-content');
  
  tabs.forEach(tab => {
    tab.classList.toggle('active', tab.dataset.tab === tabId);
  });
  
  contents.forEach(content => {
    content.classList.toggle('active', content.id === tabId);
  });
}

// ============================================
// PRODUCT IMAGE GALLERY
// ============================================
function changeMainImage(src, thumbnail) {
  const mainImage = document.querySelector('.main-image img');
  const thumbnails = document.querySelectorAll('.thumbnail');
  
  if (mainImage) {
    mainImage.src = src;
  }
  
  thumbnails.forEach(t => t.classList.remove('active'));
  if (thumbnail) {
    thumbnail.classList.add('active');
  }
}

// ============================================
// SEARCH FUNCTIONALITY
// ============================================
function handleSearch(event) {
  event.preventDefault();
  const searchInput = document.querySelector('.search-bar input[type="text"]');
  if (searchInput && searchInput.value.trim()) {
    window.location.href = `katalog.html?search=${encodeURIComponent(searchInput.value.trim())}`;
  }
}

// ============================================
// MOBILE MENU
// ============================================
function toggleMobileMenu() {
  const nav = document.querySelector('.nav');
  if (nav) {
    nav.classList.toggle('mobile-active');
  }
}

// ============================================
// SAMPLE PRODUCTS DATA
// ============================================
const sampleProducts = [
  {
    id: 1,
    name: 'Asus ZenBook',
    category: 'Notebook',
    price: 13000000,
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400',
    badge: 'new'
  },
  {
    id: 2,
    name: 'Mouse Wireless GT90',
    category: 'Mouse',
    price: 480000,
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400',
    badge: null
  },
  {
    id: 3,
    name: 'Mi Band 8',
    category: 'Smart Band',
    price: 450000,
    image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=400',
    badge: 'sale'
  },
  {
    id: 4,
    name: 'Macbook Air M1',
    category: 'Notebook',
    price: 21000000,
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400',
    badge: null
  },
  {
    id: 5,
    name: 'Keyboard Wireless Logitech',
    category: 'Aksesoris',
    price: 480000,
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400',
    badge: null
  },
  {
    id: 6,
    name: 'JBL Speaker Portable',
    category: 'Speaker',
    price: 1200000,
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400',
    badge: 'new'
  },
  {
    id: 7,
    name: 'Samsung Galaxy S23',
    category: 'Smartphone',
    price: 12000000,
    image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400',
    badge: null
  },
  {
    id: 8,
    name: 'Hardisk External WD 1TB',
    category: 'Storage',
    price: 1150000,
    image: 'https://images.unsplash.com/photo-1531492746076-161ca9bcad58?w=400',
    badge: null
  },
  {
    id: 9,
    name: 'Harman Kardon Onyx Studio',
    category: 'Speaker',
    price: 3200000,
    image: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=400',
    badge: 'sale'
  },
  {
    id: 10,
    name: 'Headset JBL Bluetooth',
    category: 'Audio',
    price: 490000,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
    badge: null
  },
  {
    id: 11,
    name: 'Mouse Logi Blue',
    category: 'Mouse',
    price: 620000,
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400',
    badge: null
  },
  {
    id: 12,
    name: 'Samsung PRO SSD 500GB',
    category: 'Storage',
    price: 1540000,
    image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400',
    badge: 'new'
  }
];

// ============================================
// RENDER PRODUCTS
// ============================================
function renderProducts(containerId, products = sampleProducts, limit = null) {
  const container = document.getElementById(containerId);
  if (!container) return;
  
  const productsToRender = limit ? products.slice(0, limit) : products;
  
  container.innerHTML = productsToRender.map(product => `
    <div class="product-card fade-in">
      <div class="product-image">
        ${product.badge ? `<div class="product-badges"><span class="badge badge-${product.badge}">${product.badge === 'sale' ? 'Diskon' : 'Baru'}</span></div>` : ''}
        <img src="${product.image}" alt="${product.name}">
        <div class="product-actions">
          <button class="action-btn" onclick="addToWishlist(${product.id})" title="Tambah ke Wishlist">
            <i class="far fa-heart"></i>
          </button>
          <button class="action-btn" onclick="quickView(${product.id})" title="Lihat Detail">
            <i class="far fa-eye"></i>
          </button>
        </div>
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3 class="product-title">
          <a href="product.html?id=${product.id}">${product.name}</a>
        </h3>
        <div class="product-price">
          <span class="current-price">${formatPrice(product.price)}</span>
        </div>
        <button class="add-to-cart" onclick="addToCart(${product.id}, '${product.name}', ${product.price}, '${product.image}')">
          <i class="fas fa-shopping-cart"></i>
          Tambah ke Keranjang
        </button>
      </div>
    </div>
  `).join('');
}

// ============================================
// FILTER & SORT PRODUCTS
// ============================================
function filterProducts(category) {
  const filtered = category === 'all' 
    ? sampleProducts 
    : sampleProducts.filter(p => p.category.toLowerCase() === category.toLowerCase());
  
  renderProducts('productsGrid', filtered);
}

function sortProducts(sortBy) {
  let sorted = [...sampleProducts];
  
  switch(sortBy) {
    case 'price-low':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-high':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'name':
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    default:
      // Default sorting
      break;
  }
  
  renderProducts('productsGrid', sorted);
}

// ============================================
// CHECKOUT FUNCTIONS
// ============================================
function renderOrderSummary() {
  const container = document.querySelector('.order-items');
  const subtotalEl = document.querySelector('.subtotal-amount');
  const totalEl = document.querySelector('.total-amount');
  
  if (!container) return;
  
  container.innerHTML = Cart.items.map(item => `
    <div class="order-item">
      <div class="order-item-image">
        <img src="${item.image}" alt="${item.name}">
      </div>
      <div class="order-item-info">
        <h4 class="order-item-title">${item.name}</h4>
        <p class="order-item-qty">Qty: ${item.quantity}</p>
      </div>
      <span class="order-item-price">${formatPrice(item.price * item.quantity)}</span>
    </div>
  `).join('');
  
  const subtotal = Cart.getTotal();
  const shipping = 25000;
  const total = subtotal + shipping;
  
  if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
  if (totalEl) totalEl.textContent = formatPrice(total);
}

function processCheckout(event) {
  event.preventDefault();
  
  // Validate form
  const form = event.target;
  const formData = new FormData(form);
  
  // Simple validation
  let isValid = true;
  form.querySelectorAll('input[required]').forEach(input => {
    if (!input.value.trim()) {
      input.style.borderColor = 'var(--accent-color)';
      isValid = false;
    } else {
      input.style.borderColor = 'var(--border-color)';
    }
  });
  
  if (!isValid) {
    showToast('Mohon lengkapi semua field yang diperlukan!', 'error');
    return;
  }
  
  // Save order
  const order = {
    id: Date.now(),
    items: Cart.items,
    total: Cart.getTotal() + 25000,
    customer: Object.fromEntries(formData),
    date: new Date().toISOString(),
    status: 'pending'
  };
  
  const orders = JSON.parse(localStorage.getItem('orders')) || [];
  orders.push(order);
  localStorage.setItem('orders', JSON.stringify(orders));
  localStorage.setItem('lastOrder', JSON.stringify(order));
  
  // Clear cart
  Cart.items = [];
  Cart.save();
  
  // Redirect to confirmation
  window.location.href = 'konfirmasi-pembayaran.html';
}

// ============================================
// INITIALIZE
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  // Initialize slider
  Slider.init();
  
  // Initialize cart UI
  Cart.updateUI();
  
  // Render products on homepage
  renderProducts('featuredProducts', sampleProducts, 8);
  
  // Render products on catalog page
  renderProducts('productsGrid');
  
  // Render order summary on checkout
  renderOrderSummary();
  
  // Search form
  const searchForm = document.querySelector('.search-bar');
  if (searchForm) {
    searchForm.addEventListener('submit', handleSearch);
  }
  
  // Cart sidebar close
  const cartOverlay = document.querySelector('.cart-overlay');
  const cartClose = document.querySelector('.cart-close');
  
  if (cartOverlay) {
    cartOverlay.addEventListener('click', toggleCart);
  }
  if (cartClose) {
    cartClose.addEventListener('click', toggleCart);
  }
  
  // Modal close
  const modalOverlay = document.querySelector('.modal-overlay');
  const modalClose = document.querySelector('.modal-close');
  
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) toggleAuthModal(false);
    });
  }
  if (modalClose) {
    modalClose.addEventListener('click', () => toggleAuthModal(false));
  }
  
  // WhatsApp widget close
  const waClose = document.querySelector('.wa-close');
  if (waClose) {
    waClose.addEventListener('click', toggleWhatsApp);
  }
  
  // Checkout form
  const checkoutForm = document.getElementById('checkoutForm');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', processCheckout);
  }
  
  // Product tabs
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  
  // Thumbnails
  const thumbnails = document.querySelectorAll('.thumbnail');
  thumbnails.forEach(thumb => {
    thumb.addEventListener('click', () => {
      const img = thumb.querySelector('img');
      if (img) changeMainImage(img.src, thumb);
    });
  });
  
  // Sort products
  const sortSelect = document.getElementById('sortProducts');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => sortProducts(e.target.value));
  }
  
  // Load last order for confirmation page
  if (window.location.pathname.includes('konfirmasi-pembayaran')) {
    const lastOrder = JSON.parse(localStorage.getItem('lastOrder'));
    if (lastOrder) {
      const orderIdEl = document.getElementById('orderId');
      const orderTotalEl = document.getElementById('orderTotal');
      if (orderIdEl) orderIdEl.textContent = `#${lastOrder.id}`;
      if (orderTotalEl) orderTotalEl.textContent = formatPrice(lastOrder.total);
    }
  }
});

// Escape key to close modals
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    toggleAuthModal(false);
    const cartSidebar = document.querySelector('.cart-sidebar');
    if (cartSidebar && cartSidebar.classList.contains('active')) {
      toggleCart();
    }
  }
});

