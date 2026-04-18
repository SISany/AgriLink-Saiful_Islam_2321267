/* ============================================
   AgriLink — Dashboard JS
   ============================================ */

/* --- Initialize Dashboard --- */
function initDashboard(expectedRole) {
  var user = getCurrentUser();
  if (!user) {
    window.location.href = '../login.html';
    return;
  }

  // Merge full user data from agrilink_users (has all registration fields)
  var users = JSON.parse(localStorage.getItem('agrilink_users') || '[]');
  var fullUser = null;
  for (var i = 0; i < users.length; i++) {
    if (users[i].email === user.email) { fullUser = users[i]; break; }
  }
  if (fullUser) {
    for (var key in fullUser) {
      if (fullUser[key] && key !== 'password' && !user[key]) {
        user[key] = fullUser[key];
      }
    }
  }

  var nameEl = document.getElementById('sidebarUserName');
  if (nameEl) nameEl.textContent = user.name;
  var topbarName = document.getElementById('topbarUserName');
  if (topbarName) topbarName.textContent = user.name;

  loadProfileData(user);
  setupSidebarNav();
}

/* --- Load Profile Data into Form --- */
function loadProfileData(user) {
  var profileSection = document.getElementById('section-profile');
  if (!profileSection) return;

  var inputs = profileSection.querySelectorAll('input');
  for (var i = 0; i < inputs.length; i++) {
    var input = inputs[i];
    var label = getInputLabel(input);

    if (input.id === 'profileName' || label.includes('full name') || label.includes('owner name')) {
      input.value = user.name || '';
    } else if (input.id === 'profileEmail' || label.includes('email')) {
      input.value = user.email || '';
    } else if (input.id === 'profilePhone' || label.includes('phone')) {
      input.value = user.phone || '';
    } else if (input.id === 'profileDistrict' || label.includes('district')) {
      input.value = user.district || '';
    } else if (input.id === 'profileFarmSize' || label.includes('farm size')) {
      input.value = user.farmSize || '';
    } else if (input.id === 'profileCrops' || label.includes('primary crops')) {
      input.value = user.primaryCrops || '';
    } else if (label.includes('address')) {
      input.value = user.address || '';
    } else if (label.includes('business name')) {
      input.value = user.businessName || user.name || '';
    } else if (label.includes('shop name')) {
      input.value = user.shopName || '';
    } else if (label.includes('trade license')) {
      input.value = user.tradeLicense || '';
    } else if (label.includes('officer id')) {
      input.value = user.officerId || '';
    } else if (label.includes('assigned area')) {
      input.value = user.assignedArea || '';
    } else if (label.includes('designation')) {
      input.value = user.designation || '';
    }
  }
}

/* --- Get label text for an input --- */
function getInputLabel(input) {
  var formGroup = input.closest('.form-group');
  if (formGroup) {
    var labelEl = formGroup.querySelector('.form-label');
    if (labelEl) return labelEl.textContent.trim().toLowerCase();
  }
  return '';
}

/* --- Sidebar Navigation --- */
function setupSidebarNav() {
  var navItems = document.querySelectorAll('.sidebar-nav .nav-item');
  navItems.forEach(function(item) {
    item.addEventListener('click', function(e) {
      var section = this.getAttribute('data-section');
      if (!section) return;
      e.preventDefault();
      showSection(section);
    });
  });
}

function showSection(sectionName) {
  document.querySelectorAll('.dashboard-section').forEach(function(s) {
    s.classList.remove('active');
  });
  var target = document.getElementById('section-' + sectionName);
  if (target) target.classList.add('active');
  document.querySelectorAll('.sidebar-nav .nav-item').forEach(function(n) {
    n.classList.remove('active');
    if (n.getAttribute('data-section') === sectionName) {
      n.classList.add('active');
    }
  });
  if (window.innerWidth < 992) {
    var sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.remove('open');
  }
}

function toggleSidebar() {
  var sidebar = document.getElementById('sidebar');
  if (sidebar) sidebar.classList.toggle('open');
}

/* ============================================
   Helper: read form inputs from a form element
   ============================================ */
function readFormInputs(formEl) {
  var data = {};
  var inputs = formEl.querySelectorAll('input, select, textarea');
  for (var i = 0; i < inputs.length; i++) {
    var inp = inputs[i];
    var label = inp.closest('.form-group')?.querySelector('.form-label')?.textContent?.trim() || '';
    var key = label.replace(/[^a-zA-Z0-9]/g, '');
    if (key) data[key] = inp.value.trim();
  }
  return data;
}

/* ============================================
   FARMER: Add Product
   ============================================ */
function showAddProductModal() {
  var modal = new bootstrap.Modal(document.getElementById('addProductModal'));
  modal.show();
}

function addProduct() {
  var form = document.getElementById('addProductForm');
  var inputs = form.querySelectorAll('input, select, textarea');
  var name = inputs[0].value.trim();
  var category = inputs[1].value;
  var price = inputs[2].value.trim();
  var stock = inputs[3].value.trim();

  if (!name || !category || !price || !stock) {
    showToast('Please fill in all required fields', 'error');
    return;
  }

  var tbody = document.getElementById('myProductsTable');
  if (tbody) {
    var tr = document.createElement('tr');
    tr.innerHTML = '<td>' + escapeHtml(name) + '</td>' +
      '<td>' + escapeHtml(category) + '</td>' +
      '<td>৳' + escapeHtml(price) + '/kg</td>' +
      '<td>' + escapeHtml(stock) + ' kg</td>' +
      '<td><span class="badge-status delivered">Active</span></td>' +
      '<td><button class="btn btn-sm btn-outline-primary me-1" onclick="editProduct(this)">Edit</button>' +
      '<button class="btn btn-sm btn-outline-danger" onclick="deleteProduct(this)">Delete</button></td>';
    tbody.appendChild(tr);
  }

  // Update stat card
  var statVal = document.querySelector('#section-overview .stat-card.green .value');
  if (statVal) statVal.textContent = parseInt(statVal.textContent) + 1;

  form.reset();
  showToast('Product added successfully!', 'success');
  var modal = bootstrap.Modal.getInstance(document.getElementById('addProductModal'));
  if (modal) modal.hide();
}

/* ============================================
   FARMER: Edit / Delete Product
   ============================================ */
function editProduct(btn) {
  var row = btn.closest('tr');
  var cells = row.querySelectorAll('td');
  var name = cells[0].textContent;
  var price = cells[2].textContent.replace(/[৳\/kg]/g, '').trim();
  var stock = cells[3].textContent.replace(/[^0-9]/g, '');

  var newName = prompt('Product Name:', name);
  if (newName === null) return;
  var newPrice = prompt('Price (৳/kg):', price);
  if (newPrice === null) return;
  var newStock = prompt('Stock (kg):', stock);
  if (newStock === null) return;

  cells[0].textContent = newName;
  cells[2].textContent = '৳' + newPrice + '/kg';
  cells[3].textContent = newStock + ' kg';
  showToast('Product updated!', 'success');
}

function deleteProduct(btn) {
  if (!confirm('Are you sure you want to delete this product?')) return;
  var row = btn.closest('tr');
  row.remove();
  var statVal = document.querySelector('#section-overview .stat-card.green .value');
  if (statVal) statVal.textContent = Math.max(0, parseInt(statVal.textContent) - 1);
  showToast('Product deleted', 'success');
}

/* ============================================
   FARMER: Add Land
   ============================================ */
function addLand() {
  var form = document.getElementById('addLandForm');
  var inputs = form.querySelectorAll('input, select');
  var name = inputs[0].value.trim();
  var location = inputs[1].value.trim();
  var upazila = inputs[2].value.trim();
  var size = inputs[3].value.trim();
  var soilType = inputs[4].value;
  var currentCrop = inputs[5].value.trim() || '—';

  if (!name || !location || !size || !soilType) {
    showToast('Please fill in all required fields', 'error');
    return;
  }

  var locStr = upazila ? location + ', ' + upazila : location;
  var tbody = document.querySelector('#section-lands .table tbody');
  if (tbody) {
    var tr = document.createElement('tr');
    tr.innerHTML = '<td>' + escapeHtml(name) + '</td>' +
      '<td>' + escapeHtml(locStr) + '</td>' +
      '<td>' + escapeHtml(size) + ' acres</td>' +
      '<td>' + escapeHtml(soilType) + '</td>' +
      '<td>' + escapeHtml(currentCrop) + '</td>' +
      '<td><span class="badge-status pending">Fallow</span></td>';
    tbody.appendChild(tr);
  }

  form.reset();
  showToast('Land added successfully!', 'success');
  var modal = bootstrap.Modal.getInstance(document.getElementById('addLandModal'));
  if (modal) modal.hide();
}

/* ============================================
   FARMER: Create Crop Plan
   ============================================ */
function createCropPlan() {
  var form = document.getElementById('newCropPlanForm');
  var inputs = form.querySelectorAll('input, select, textarea');
  var cropName = inputs[0].value.trim();
  var season = inputs[1].value;
  var year = inputs[2].value.trim();
  var land = inputs[3].value;
  var plantingDate = inputs[5].value;
  var harvestDate = inputs[6].value;

  if (!cropName || !season || !land) {
    showToast('Please fill in all required fields', 'error');
    return;
  }

  var container = document.querySelector('#section-cropplans .row');
  if (container) {
    var col = document.createElement('div');
    col.className = 'col-md-6';
    col.innerHTML = '<div class="crop-plan-card">' +
      '<div class="d-flex justify-content-between"><h6 style="font-weight:600">' + escapeHtml(cropName) + ' — ' + escapeHtml(season) + ' ' + escapeHtml(year) + '</h6><span class="badge bg-warning text-dark">Planned</span></div>' +
      '<p style="font-size:13px;color:#666;margin:8px 0">Land: ' + escapeHtml(land) + '</p>' +
      '<div class="plan-timeline"><div class="d-flex justify-content-between" style="font-size:12px;color:#888"><span>Planting: ' + (plantingDate || 'TBD') + '</span><span>Harvest: ' + (harvestDate || 'TBD') + '</span></div>' +
      '<div style="height:6px;background:#e0e0e0;border-radius:3px;margin-top:5px"><div style="height:100%;width:0%;background:var(--secondary);border-radius:3px"></div></div>' +
      '<small style="color:var(--secondary)">Not Started</small></div></div>';
    container.appendChild(col);
  }

  var statVal = document.querySelector('#section-overview .stat-card.purple .value');
  if (statVal) statVal.textContent = parseInt(statVal.textContent) + 1;

  form.reset();
  showToast('Crop plan created!', 'success');
  var modal = bootstrap.Modal.getInstance(document.getElementById('newCropPlanModal'));
  if (modal) modal.hide();
}

/* ============================================
   FARMER: Filter Orders
   ============================================ */
function filterOrders(status, btn) {
  // Update active button
  var btns = btn.parentElement.querySelectorAll('.btn');
  btns.forEach(function(b) {
    b.className = b.className.replace(/btn-success|btn-warning|btn-info|btn-primary/g, function(m) { return 'btn-outline' + m.substring(3); });
  });
  btn.className = btn.className.replace(/btn-outline-\w+/, function(m) { return m.replace('btn-outline-', 'btn-'); });

  var rows = btn.closest('.dashboard-section').querySelectorAll('table tbody tr');
  rows.forEach(function(row) {
    if (status === 'all') { row.style.display = ''; return; }
    var badge = row.querySelector('.badge-status');
    if (badge) {
      var text = badge.textContent.trim().toLowerCase();
      row.style.display = text === status.toLowerCase() ? '' : 'none';
    }
  });
}

/* ============================================
   FARMER / ALL: Update Profile
   ============================================ */
function updateProfile(btn) {
  var form = btn.closest('form');
  if (!form) { showToast('Profile updated!', 'success'); return; }
  var user = getCurrentUser();
  if (!user) return;

  var inputs = form.querySelectorAll('input');
  for (var i = 0; i < inputs.length; i++) {
    var input = inputs[i];
    var label = getInputLabel(input);

    if (input.id === 'profileName' || label.includes('full name') || label.includes('owner name')) {
      user.name = input.value.trim();
    } else if (input.id === 'profileEmail' || label.includes('email')) {
      user.email = input.value.trim();
    } else if (input.id === 'profilePhone' || label.includes('phone')) {
      user.phone = input.value.trim();
    } else if (input.id === 'profileDistrict' || label.includes('district')) {
      user.district = input.value.trim();
    } else if (input.id === 'profileFarmSize' || label.includes('farm size')) {
      user.farmSize = input.value.trim();
    } else if (input.id === 'profileCrops' || label.includes('primary crops')) {
      user.primaryCrops = input.value.trim();
    } else if (label.includes('address')) {
      user.address = input.value.trim();
    } else if (label.includes('business name')) {
      user.businessName = input.value.trim();
    } else if (label.includes('shop name')) {
      user.shopName = input.value.trim();
    } else if (label.includes('trade license')) {
      user.tradeLicense = input.value.trim();
    } else if (label.includes('officer id')) {
      user.officerId = input.value.trim();
    } else if (label.includes('assigned area')) {
      user.assignedArea = input.value.trim();
    } else if (label.includes('designation')) {
      user.designation = input.value.trim();
    }
  }

  setCurrentUser(user);

  // Also update in agrilink_users localStorage
  var users = JSON.parse(localStorage.getItem('agrilink_users') || '[]');
  for (var j = 0; j < users.length; j++) {
    if (users[j].email === user.email) {
      for (var key in user) {
        users[j][key] = user[key];
      }
      localStorage.setItem('agrilink_users', JSON.stringify(users));
      break;
    }
  }

  // Update sidebar and topbar names
  var nameEl = document.getElementById('sidebarUserName');
  if (nameEl) nameEl.textContent = user.name;
  var topbarName = document.getElementById('topbarUserName');
  if (topbarName) topbarName.textContent = user.name;

  showToast('Profile updated successfully!', 'success');
}

/* ============================================
   WHOLESALER: Order from Farmer
   ============================================ */
function orderFromFarmer(btn) {
  var row = btn.closest('tr');
  var cells = row.querySelectorAll('td');
  var product = cells[0].textContent;
  var farmer = cells[1].textContent;
  var available = cells[2].textContent;
  var price = cells[3].textContent;

  var qty = prompt('Enter quantity to order from ' + farmer + ' (' + available + ' available):', '100');
  if (!qty || isNaN(qty) || parseInt(qty) <= 0) return;

  var priceNum = parseInt(price.replace(/[^0-9]/g, ''));
  var total = priceNum * parseInt(qty);
  var orderId = '#WPR-' + (300 + Math.floor(Math.random() * 100));
  var today = new Date();
  var dateStr = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  // Add to purchases table
  var purchasesTbody = document.querySelector('#section-purchases .table tbody');
  if (purchasesTbody) {
    var tr = document.createElement('tr');
    tr.innerHTML = '<td>' + orderId + '</td><td>' + escapeHtml(product) + '</td><td>' + escapeHtml(farmer) + '</td>' +
      '<td>' + escapeHtml(qty) + ' kg</td><td>৳' + total.toLocaleString() + '</td><td>' + dateStr + '</td>' +
      '<td><span class="badge-status pending">Pending</span></td>';
    purchasesTbody.insertBefore(tr, purchasesTbody.firstChild);
  }

  showToast('Order placed for ' + qty + ' kg of ' + product + '!', 'success');
}

/* ============================================
   WHOLESALER: Contact Supplier
   ============================================ */
function contactSupplier(btn) {
  var row = btn.closest('tr');
  var cells = row.querySelectorAll('td');
  var name = cells[0].textContent;
  var type = cells[1].textContent;
  var location = cells[2].textContent;
  var phone = cells[4] ? cells[4].textContent : 'N/A';
  alert('Contact ' + name + '\nType: ' + type + '\nLocation: ' + location + '\nPhone: ' + phone);
}

/* ============================================
   WHOLESALER: Submit Demand Report
   ============================================ */
function submitDemandReport(btn) {
  var form = btn.closest('form') || btn.closest('.card-body').querySelector('form');
  if (!form) { showToast('Report submitted!', 'success'); return; }
  var inputs = form.querySelectorAll('input, select, textarea');
  var filled = false;
  for (var i = 0; i < inputs.length; i++) {
    if (inputs[i].value.trim()) { filled = true; break; }
  }
  if (!filled) { showToast('Please fill in the report details', 'error'); return; }
  form.reset();
  showToast('Demand report submitted successfully!', 'success');
}

/* ============================================
   RETAILER: Buy from Wholesaler
   ============================================ */
function buyFromWholesaler(btn) {
  var row = btn.closest('tr');
  var cells = row.querySelectorAll('td');
  var product = cells[0].textContent;
  var wholesaler = cells[1].textContent;
  var available = cells[2].textContent;
  var price = cells[3].textContent;

  var qty = prompt('Enter quantity to buy from ' + wholesaler + ' (' + available + ' available):', '50');
  if (!qty || isNaN(qty) || parseInt(qty) <= 0) return;

  var priceNum = parseInt(price.replace(/[^0-9]/g, ''));
  var total = priceNum * parseInt(qty);
  var orderId = '#RPR-' + (300 + Math.floor(Math.random() * 100));
  var today = new Date();
  var dateStr = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  var purchasesTbody = document.querySelector('#section-purchases .table tbody');
  if (purchasesTbody) {
    var tr = document.createElement('tr');
    tr.innerHTML = '<td>' + orderId + '</td><td>' + escapeHtml(product) + '</td><td>' + escapeHtml(wholesaler) + '</td>' +
      '<td>' + escapeHtml(qty) + ' kg</td><td>৳' + total.toLocaleString() + '</td><td>' + dateStr + '</td>' +
      '<td><span class="badge-status pending">Pending</span></td>';
    purchasesTbody.insertBefore(tr, purchasesTbody.firstChild);
  }

  showToast('Purchase order placed for ' + qty + ' kg of ' + product + '!', 'success');
}

/* ============================================
   RETAILER: Submit Sales Data
   ============================================ */
function submitSalesData(btn) {
  var form = btn.closest('form');
  if (!form) { showToast('Sales data uploaded!', 'success'); return; }
  var inputs = form.querySelectorAll('input, select');
  var product = inputs[0].value;
  var qtySold = inputs[1].value.trim();
  var sellingPrice = inputs[2].value.trim();
  var saleDate = inputs[3].value;

  if (!qtySold || !sellingPrice) { showToast('Please fill in quantity and price', 'error'); return; }

  form.reset();
  showToast('Sales data for ' + product + ' uploaded successfully!', 'success');
}

/* ============================================
   CONSUMER: Track Order
   ============================================ */
function trackOrder(btn) {
  var row = btn.closest('tr');
  var orderId = row.querySelector('td').textContent;
  var status = row.querySelector('.badge-status').textContent.trim();
  showSection('overview');
  showToast('Tracking ' + orderId + ' — Status: ' + status, 'info');
}

/* ============================================
   CONSUMER: Review Order
   ============================================ */
function reviewOrder(btn) {
  var row = btn.closest('tr');
  var product = row.querySelectorAll('td')[1].textContent;
  var seller = row.querySelectorAll('td')[2].textContent;
  showSection('reviews');
  // Pre-select the product/seller in the review form
  var selects = document.querySelectorAll('#section-reviews select');
  if (selects[0]) {
    for (var i = 0; i < selects[0].options.length; i++) {
      if (selects[0].options[i].text.includes(product)) {
        selects[0].selectedIndex = i;
        break;
      }
    }
  }
  showToast('Write your review for ' + product, 'info');
}

/* ============================================
   CONSUMER: Submit Review
   ============================================ */
function submitReview(btn) {
  var form = btn.closest('form');
  if (!form) { showToast('Review submitted!', 'success'); return; }
  var inputs = form.querySelectorAll('select, textarea');
  var productSeller = inputs[0].value;
  var rating = inputs[1].value;
  var reviewText = inputs[2].value.trim();

  if (!reviewText) { showToast('Please write your review', 'error'); return; }

  // Extract star count
  var starMatch = rating.match(/\((\d)\)/);
  var starCount = starMatch ? parseInt(starMatch[1]) : 5;
  var stars = '';
  for (var i = 0; i < starCount; i++) stars += '⭐';

  var today = new Date();
  var dateStr = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  // Add to past reviews
  var pastReviews = document.querySelector('#section-reviews .card:last-child .card-body');
  if (pastReviews) {
    var div = document.createElement('div');
    div.style.cssText = 'border-bottom:1px solid #eee;padding:12px 0';
    div.innerHTML = '<div class="d-flex justify-content-between"><strong style="font-size:14px">' + escapeHtml(productSeller) + '</strong><span style="font-size:12px;color:#999">' + dateStr + '</span></div>' +
      '<div style="color:#f59e0b;font-size:14px">' + stars + '</div>' +
      '<p style="font-size:13px;color:#555;margin:5px 0 0">' + escapeHtml(reviewText) + '</p>';
    pastReviews.insertBefore(div, pastReviews.firstChild);
  }

  // Mark the order as reviewed in myorders table
  var orderRows = document.querySelectorAll('#section-myorders tbody tr');
  orderRows.forEach(function(row) {
    var reviewBtn = row.querySelector('.btn-outline-warning');
    if (reviewBtn) {
      var p = row.querySelectorAll('td')[1].textContent;
      if (productSeller.includes(p)) {
        reviewBtn.outerHTML = '<span style="font-size:12px;color:green">✓ Reviewed</span>';
      }
    }
  });

  var statVal = document.querySelector('#section-overview .stat-card.blue .value');
  if (statVal) statVal.textContent = parseInt(statVal.textContent) + 1;

  form.reset();
  showToast('Review submitted! Thank you!', 'success');
}

/* ============================================
   OFFICER: View Farmer Details
   ============================================ */
function viewFarmer(btn) {
  var row = btn.closest('tr');
  var cells = row.querySelectorAll('td');
  var name = cells[0].textContent;
  var location = cells[1].textContent;
  var farmSize = cells[2].textContent;
  var crops = cells[3].textContent;
  var lands = cells[4].textContent;
  var status = cells[5].textContent.trim();
  alert('Farmer Details\n\nName: ' + name + '\nLocation: ' + location + '\nFarm Size: ' + farmSize + '\nPrimary Crops: ' + crops + '\nLands: ' + lands + '\nStatus: ' + status);
}

/* ============================================
   OFFICER: Send Instruction
   ============================================ */
function sendInstruction(btn) {
  var form = btn.closest('form');
  if (!form) { showToast('Instruction sent!', 'success'); return; }
  var inputs = form.querySelectorAll('input, select, textarea');
  var farmer = inputs[0].value;
  var category = inputs[1].value;
  var title = inputs[2].value.trim();
  var details = inputs[3].value.trim();

  if (!title || !details) { showToast('Please fill in the title and details', 'error'); return; }

  // Add to recent instructions on overview
  var instructionContainer = document.querySelector('#section-overview .card:last-child .card-body');
  if (instructionContainer) {
    var today = new Date();
    var dateStr = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    var card = document.createElement('div');
    card.className = 'instruction-card';
    card.innerHTML = '<div class="d-flex justify-content-between"><h6 style="font-weight:600;font-size:14px">' + escapeHtml(title) + ' → ' + escapeHtml(farmer) + '</h6><span style="font-size:12px;color:#999">' + dateStr + '</span></div>' +
      '<p style="font-size:13px;color:#555;margin:5px 0">' + escapeHtml(details) + '</p>';
    instructionContainer.insertBefore(card, instructionContainer.firstChild);
  }

  var statVal = document.querySelector('#section-overview .stat-card.orange .value');
  if (statVal) statVal.textContent = parseInt(statVal.textContent) + 1;

  form.reset();
  showToast('Instruction sent to ' + farmer + '!', 'success');
}

/* ============================================
   OFFICER: Approve Crop Plan
   ============================================ */
function approveCropPlan(btn) {
  var card = btn.closest('.crop-plan-card');
  if (!card) { showToast('Crop plan approved!', 'success'); return; }
  var badge = card.querySelector('.badge');
  if (badge) {
    badge.className = 'badge bg-success';
    badge.textContent = 'Approved';
  }
  var actionDiv = btn.closest('.d-flex');
  if (actionDiv) actionDiv.innerHTML = '<span style="font-size:13px;color:green"><i class="bi bi-check-circle"></i> Approved</span>';

  var statVal = document.querySelector('#section-overview .stat-card.blue .value');
  if (statVal) statVal.textContent = parseInt(statVal.textContent) + 1;

  showToast('Crop plan approved!', 'success');
}

/* ============================================
   ADMIN: User Management
   ============================================ */
function editUser(btn) {
  var row = btn.closest('tr');
  var cells = row.querySelectorAll('td');
  var name = cells[1].textContent;
  var email = cells[2].textContent;

  var newName = prompt('Edit User Name:', name);
  if (newName === null) return;
  var newEmail = prompt('Edit Email:', email);
  if (newEmail === null) return;

  cells[1].textContent = newName;
  cells[2].textContent = newEmail;
  showToast('User updated!', 'success');
}

function banUser(btn) {
  var row = btn.closest('tr');
  var name = row.querySelectorAll('td')[1].textContent;
  if (!confirm('Are you sure you want to ban ' + name + '?')) return;

  var statusCell = row.querySelectorAll('td')[6];
  if (statusCell) statusCell.innerHTML = '<span class="badge-status" style="background:#ffebee;color:#d32f2f">Banned</span>';
  btn.textContent = 'Unban';
  btn.className = 'btn btn-sm btn-outline-success';
  btn.setAttribute('onclick', 'unbanUser(this)');
  showToast(name + ' has been banned', 'success');
}

function unbanUser(btn) {
  var row = btn.closest('tr');
  var name = row.querySelectorAll('td')[1].textContent;
  var statusCell = row.querySelectorAll('td')[6];
  if (statusCell) statusCell.innerHTML = '<span class="badge-status delivered">Active</span>';
  btn.textContent = 'Ban';
  btn.className = 'btn btn-sm btn-outline-danger';
  btn.setAttribute('onclick', 'banUser(this)');
  showToast(name + ' has been unbanned', 'success');
}

function approveUser(btn) {
  var row = btn.closest('tr');
  var name = row.querySelectorAll('td')[1].textContent;
  var statusCell = row.querySelectorAll('td')[6];
  if (statusCell) statusCell.innerHTML = '<span class="badge-status delivered">Active</span>';
  var actionCell = row.querySelector('td:last-child');
  if (actionCell) actionCell.innerHTML = '<button class="btn btn-sm btn-outline-primary me-1" onclick="editUser(this)">Edit</button><button class="btn btn-sm btn-outline-danger" onclick="banUser(this)">Ban</button>';
  showToast(name + ' approved!', 'success');
}

function rejectUser(btn) {
  var row = btn.closest('tr');
  var name = row.querySelectorAll('td')[1].textContent;
  if (!confirm('Reject and remove ' + name + '?')) return;
  row.remove();
  showToast(name + ' rejected', 'success');
}

/* ============================================
   ADMIN: Product Management
   ============================================ */
function viewAdminProduct(btn) {
  var row = btn.closest('tr');
  var cells = row.querySelectorAll('td');
  alert('Product: ' + cells[0].textContent + '\nFarmer: ' + cells[1].textContent + '\nCategory: ' + cells[2].textContent + '\nPrice: ' + cells[3].textContent + '\nStock: ' + cells[4].textContent);
}

function removeProduct(btn) {
  var row = btn.closest('tr');
  var name = row.querySelector('td').textContent;
  if (!confirm('Remove ' + name + ' from the platform?')) return;
  row.remove();
  showToast(name + ' removed!', 'success');
}

function approveProduct(btn) {
  var row = btn.closest('tr');
  var name = row.querySelector('td').textContent;
  var statusCell = row.querySelectorAll('td')[5];
  if (statusCell) statusCell.innerHTML = '<span class="badge-status delivered">Active</span>';
  var actionCell = row.querySelector('td:last-child');
  if (actionCell) actionCell.innerHTML = '<button class="btn btn-sm btn-outline-primary me-1" onclick="viewAdminProduct(this)">View</button><button class="btn btn-sm btn-outline-danger" onclick="removeProduct(this)">Remove</button>';
  showToast(name + ' approved!', 'success');
}

function rejectProduct(btn) {
  var row = btn.closest('tr');
  var name = row.querySelector('td').textContent;
  if (!confirm('Reject ' + name + '?')) return;
  row.remove();
  showToast(name + ' rejected', 'success');
}

/* ============================================
   ADMIN: Save Settings
   ============================================ */
function saveSettings(btn) {
  var form = btn.closest('form');
  showToast('Settings saved successfully!', 'success');
}
