/* ============================================
   AgriLink — Main Application JS
   ============================================ */

/* --- Auth Helpers --- */
function getCurrentUser() {
  const data = localStorage.getItem('agrilink_user');
  return data ? JSON.parse(data) : null;
}

function setCurrentUser(user) {
  localStorage.setItem('agrilink_user', JSON.stringify(user));
}

function logout() {
  localStorage.removeItem('agrilink_user');
}

function handleLogout() {
  logout();
  const isDashboard = window.location.pathname.includes('/dashboard/');
  window.location.href = isDashboard ? '../login.html' : 'login.html';
}

function getDashboardPath(role) {
  const map = {
    farmer: 'dashboard/farmer.html',
    wholesaler: 'dashboard/wholesaler.html',
    retailer: 'dashboard/retailer.html',
    consumer: 'dashboard/consumer.html',
    officer: 'dashboard/officer.html',
    admin: 'dashboard/admin.html'
  };
  return map[role] || 'login.html';
}

/* --- Update Navbar Auth Buttons --- */
function updateNavbar() {
  const container = document.getElementById('nav-auth-buttons');
  if (!container) return;
  const user = getCurrentUser();
  if (user) {
    const dashPath = getDashboardPath(user.role);
    container.innerHTML = `
      <a href="${dashPath}" class="nav-link btn-login"><i class="bi bi-grid"></i> Dashboard</a>
      <a href="#" class="nav-link btn-register-nav" onclick="handleLogout()">Logout</a>
    `;
  }
}

/* --- Toast Notification --- */
function showToast(message, type) {
  type = type || 'info';
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const colors = { success: '#2E7D32', error: '#d32f2f', warning: '#FF8F00', info: '#0288D1' };
  const icons = { success: 'check-circle', error: 'x-circle', warning: 'exclamation-triangle', info: 'info-circle' };
  const toast = document.createElement('div');
  toast.className = 'toast-item';
  toast.style.cssText = 'background:#fff;padding:14px 20px;border-radius:10px;box-shadow:0 4px 20px rgba(0,0,0,0.15);display:flex;align-items:center;gap:10px;margin-bottom:8px;animation:slideIn 0.3s ease;border-left:4px solid ' + colors[type];
  toast.innerHTML = '<i class="bi bi-' + icons[type] + '" style="color:' + colors[type] + ';font-size:18px"></i><span style="font-size:14px">' + escapeHtml(message) + '</span>';
  container.appendChild(toast);
  setTimeout(function() {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(function() { toast.remove(); }, 300);
  }, 3000);
}

function escapeHtml(text) {
  var div = document.createElement('div');
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}

/* --- Password Toggle --- */
function togglePassword(inputId, btn) {
  var input = document.getElementById(inputId);
  if (input.type === 'password') {
    input.type = 'text';
    btn.innerHTML = '<i class="bi bi-eye-slash"></i>';
  } else {
    input.type = 'password';
    btn.innerHTML = '<i class="bi bi-eye"></i>';
  }
}

/* --- Product Card HTML --- */
function productCardHTML(p) {
  return '<div class="col-md-4 col-sm-6 product-item" data-category="' + p.category + '">' +
    '<div class="product-card" onclick="goToProduct(' + p.id + ')">' +
    '<div class="product-img">' + p.image + '</div>' +
    '<div class="product-body">' +
    '<span class="product-category">' + escapeHtml(p.category) + '</span>' +
    '<h5 class="product-title">' + escapeHtml(p.name) + '</h5>' +
    '<p class="product-farmer"><i class="bi bi-person"></i> ' + escapeHtml(p.farmer) + ' &mdash; ' + escapeHtml(p.location) + '</p>' +
    '<div class="product-footer">' +
    '<span class="product-price">৳' + p.price + '/' + escapeHtml(p.unit) + '</span>' +
    '<span class="product-stock">' + p.stock + ' ' + escapeHtml(p.unit) + ' available</span>' +
    '</div></div></div></div>';
}

function goToProduct(id) {
  var isDashboard = window.location.pathname.includes('/dashboard/');
  var prefix = isDashboard ? '../' : '';
  window.location.href = prefix + 'product-detail.html?id=' + id;
}

/* --- Home Page: Load Products (first 6) --- */
function loadHomeProducts() {
  var grid = document.getElementById('productsGrid');
  if (!grid) return;
  var html = '';
  var items = PRODUCTS.slice(0, 6);
  for (var i = 0; i < items.length; i++) {
    html += productCardHTML(items[i]);
  }
  grid.innerHTML = html;
  loadAgriNews();
  updateNavbar();

  // Enter key for home search
  var searchInput = document.getElementById('homeSearchInput');
  if (searchInput) {
    searchInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') searchProducts();
    });
  }
}

/* --- Home Page: Load Agricultural News (SRS 4.1.5) --- */
function loadAgriNews() {
  var grid = document.getElementById('newsGrid');
  if (!grid || typeof AGRI_NEWS === 'undefined') return;
  var html = '';
  for (var i = 0; i < AGRI_NEWS.length; i++) {
    var n = AGRI_NEWS[i];
    html += '<div class="col-md-6 col-lg-4">' +
      '<div class="news-card">' +
      '<div class="news-icon">' + n.icon + '</div>' +
      '<div class="news-body">' +
      '<span class="news-category">' + escapeHtml(n.category) + '</span>' +
      '<h5 class="news-title">' + escapeHtml(n.title) + '</h5>' +
      '<p class="news-summary">' + escapeHtml(n.summary) + '</p>' +
      '<span class="news-date"><i class="bi bi-calendar3"></i> ' + escapeHtml(n.date) + '</span>' +
      '</div></div></div>';
  }
  grid.innerHTML = html;
}

/* --- Home Page: Filter by Category --- */
function filterCategory(el, cat) {
  document.querySelectorAll('.category-tab').forEach(function(t) { t.classList.remove('active'); });
  el.classList.add('active');
  var grid = document.getElementById('productsGrid');
  var filtered = cat === 'all' ? PRODUCTS.slice(0, 6) : PRODUCTS.filter(function(p) { return p.category === cat; }).slice(0, 6);
  var html = '';
  for (var i = 0; i < filtered.length; i++) { html += productCardHTML(filtered[i]); }
  grid.innerHTML = html || '<div class="col-12 text-center text-muted py-4">No products found in this category.</div>';
}

/* --- Home Page: Search --- */
function searchProducts() {
  var q = document.getElementById('homeSearchInput').value.toLowerCase().trim();
  if (!q) { window.location.href = 'products.html'; return; }
  window.location.href = 'products.html?q=' + encodeURIComponent(q);
}

/* --- Products Page: Load All --- */
function loadAllProducts() {
  var urlParams = new URLSearchParams(window.location.search);
  var q = urlParams.get('q') || '';
  if (q) {
    var si = document.getElementById('productSearchInput');
    if (si) si.value = q;
  }
  filterProducts();
  updateNavbar();
}

function filterProducts() {
  var search = (document.getElementById('productSearchInput')?.value || '').toLowerCase().trim();
  var cat = document.getElementById('filterCategory')?.value || 'all';
  var dist = document.getElementById('filterDistrict')?.value || 'all';
  var sort = document.getElementById('filterSort')?.value || 'latest';
  var minP = parseFloat(document.getElementById('priceMin')?.value) || 0;
  var maxP = parseFloat(document.getElementById('priceMax')?.value) || Infinity;

  var results = PRODUCTS.filter(function(p) {
    var matchSearch = !search || p.name.toLowerCase().includes(search) || p.farmer.toLowerCase().includes(search) || p.location.toLowerCase().includes(search);
    var matchCat = cat === 'all' || p.category === cat;
    var matchDist = dist === 'all' || p.district === dist;
    var matchPrice = p.price >= minP && p.price <= maxP;
    return matchSearch && matchCat && matchDist && matchPrice;
  });

  if (sort === 'price-low') results.sort(function(a, b) { return a.price - b.price; });
  else if (sort === 'price-high') results.sort(function(a, b) { return b.price - a.price; });
  else if (sort === 'name') results.sort(function(a, b) { return a.name.localeCompare(b.name); });

  var grid = document.getElementById('allProductsGrid');
  var countEl = document.getElementById('resultCount');
  if (!grid) return;

  if (countEl) countEl.textContent = 'Showing ' + results.length + ' of ' + PRODUCTS.length + ' products';

  var html = '';
  for (var i = 0; i < results.length; i++) { html += productCardHTML(results[i]); }
  grid.innerHTML = html || '<div class="col-12 text-center text-muted py-5"><i class="bi bi-search" style="font-size:40px;display:block;margin-bottom:10px"></i>No products match your filters.</div>';
}

/* --- Product Detail Page --- */
function loadProductDetail() {
  var urlParams = new URLSearchParams(window.location.search);
  var id = parseInt(urlParams.get('id'));
  var product = PRODUCTS.find(function(p) { return p.id === id; });

  if (!product) {
    document.querySelector('.container').innerHTML = '<div class="text-center py-5"><h3>Product Not Found</h3><p>The product you are looking for does not exist.</p><a href="products.html" class="btn-agri btn-agri-primary">Browse Products</a></div>';
    return;
  }

  document.title = product.name + ' — AgriLink';
  safeSet('breadcrumbProduct', product.name);
  safeSet('productName', product.name);
  safeSet('productCategory', product.category.charAt(0).toUpperCase() + product.category.slice(1));
  safeSet('productLocation', product.location);
  safeSet('productFarmer', product.farmer);
  safeSet('productPrice', '৳' + product.price + '/' + product.unit);
  safeSet('productDesc', product.description);
  safeSet('productStock', product.stock + ' ' + product.unit);
  safeSet('productHarvest', product.harvestDate);
  safeSet('productMinOrder', product.minOrder + ' ' + product.unit);
  safeSet('productGrade', product.grade);
  safeSet('farmerDetailName', product.farmer);
  safeSet('farmerDetailLocation', product.location);
  safeSet('farmerDetailFarm', product.farmSize);
  safeSet('farmerDetailCrops', product.primaryCrops);
  safeSet('farmerDetailJoined', product.farmerJoined);
  safeSet('farmerDetailRating', product.farmerRating);

  var imgEl = document.getElementById('productImage');
  if (imgEl) imgEl.innerHTML = '<span style="font-size:120px">' + product.image + '</span>';

  updateTotalPrice(product.price);

  window._currentProduct = product;

  // Related products
  var related = PRODUCTS.filter(function(p) { return p.category === product.category && p.id !== product.id; }).slice(0, 3);
  var relGrid = document.getElementById('relatedProducts');
  if (relGrid) {
    var html = '';
    for (var i = 0; i < related.length; i++) { html += productCardHTML(related[i]); }
    relGrid.innerHTML = html || '<p class="text-muted">No related products found.</p>';
  }

  updateNavbar();
}

function safeSet(id, text) {
  var el = document.getElementById(id);
  if (el) el.textContent = text;
}

function changeQty(delta) {
  var input = document.getElementById('orderQty');
  var val = parseInt(input.value) + delta;
  if (val < 1) val = 1;
  input.value = val;
  if (window._currentProduct) updateTotalPrice(window._currentProduct.price);
}

function updateTotalPrice(unitPrice) {
  var qty = parseInt(document.getElementById('orderQty')?.value) || 1;
  var totalEl = document.getElementById('totalPrice');
  if (totalEl) totalEl.textContent = '৳' + (unitPrice * qty).toLocaleString();
}

function placeOrder() {
  var user = getCurrentUser();
  if (!user) { showToast('Please login to place an order', 'warning'); setTimeout(function() { window.location.href = 'login.html'; }, 1200); return; }
  var product = window._currentProduct;
  if (!product) { showToast('Product not found', 'error'); return; }
  var qty = parseInt(document.getElementById('orderQty')?.value) || 1;

  // Save to cart in localStorage
  var cart = JSON.parse(localStorage.getItem('agrilink_cart') || '[]');
  var existing = cart.find(function(item) { return item.productId === product.id; });
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ productId: product.id, name: product.name, price: product.price, unit: product.unit, qty: qty, farmer: product.farmer });
  }
  localStorage.setItem('agrilink_cart', JSON.stringify(cart));
  showToast('Added ' + qty + ' ' + product.unit + ' of ' + product.name + ' to cart!', 'success');
}

function buyNow() {
  var user = getCurrentUser();
  if (!user) { showToast('Please login to buy', 'warning'); setTimeout(function() { window.location.href = 'login.html'; }, 1200); return; }
  var product = window._currentProduct;
  if (!product) { showToast('Product not found', 'error'); return; }
  var qty = parseInt(document.getElementById('orderQty')?.value) || 1;

  // Create order in localStorage
  var orders = JSON.parse(localStorage.getItem('agrilink_orders') || '[]');
  var orderId = '#ORD-' + (2000 + orders.length + 1);
  orders.push({
    id: orderId,
    productId: product.id,
    name: product.name,
    price: product.price,
    unit: product.unit,
    qty: qty,
    total: product.price * qty,
    farmer: product.farmer,
    buyer: user.name,
    status: 'Pending',
    date: new Date().toISOString().split('T')[0]
  });
  localStorage.setItem('agrilink_orders', JSON.stringify(orders));
  showToast('Order placed successfully! Redirecting to dashboard...', 'success');
  setTimeout(function() { window.location.href = getDashboardPath(user.role); }, 1500);
}

/* --- Add keypress style to toast --- */
var style = document.createElement('style');
style.textContent = '@keyframes slideIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}.toast-container{position:fixed;top:20px;right:20px;z-index:10000}';
document.head.appendChild(style);
