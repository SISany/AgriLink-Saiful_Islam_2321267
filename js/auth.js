/* ============================================
   AgriLink — Auth JS (Login / Register)
   ============================================ */

/* --- Login Handler --- */
/* --- Login Handler --- */
function handleLogin(e) {
  e.preventDefault();
  var email = document.getElementById('loginEmail').value.trim();
  var password = document.getElementById('loginPassword').value;

  if (!email || !password) {
    showToast('Please fill in all fields', 'error');
    return false;
  }

  // Check registered users in localStorage
  var users = JSON.parse(localStorage.getItem('agrilink_users') || '[]');
  var found = users.find(function(u) { return u.email === email && u.password === password; });

  if (found) {
    // Store full user data (excluding password)
    var sessionUser = { name: found.name, email: found.email, role: found.role, district: found.district };
    if (found.phone) sessionUser.phone = found.phone;
    if (found.address) sessionUser.address = found.address;
    if (found.nid) sessionUser.nid = found.nid;
    if (found.farmSize) sessionUser.farmSize = found.farmSize;
    if (found.primaryCrops) sessionUser.primaryCrops = found.primaryCrops;
    if (found.businessName) sessionUser.businessName = found.businessName;
    if (found.tradeLicense) sessionUser.tradeLicense = found.tradeLicense;
    if (found.shopName) sessionUser.shopName = found.shopName;
    if (found.officerId) sessionUser.officerId = found.officerId;
    if (found.assignedArea) sessionUser.assignedArea = found.assignedArea;
    setCurrentUser(sessionUser);
    showToast('Login successful! Redirecting...', 'success');
    setTimeout(function() { window.location.href = getDashboardPath(found.role); }, 1000);
    return false;
  }

  // Check demo users (accept any password)
  var demoUser = null;
  for (var key in DEMO_USERS) {
    if (DEMO_USERS[key].email === email) {
      demoUser = DEMO_USERS[key];
      break;
    }
  }

  if (demoUser) {
    setCurrentUser(demoUser);
    showToast('Login successful! Redirecting...', 'success');
    setTimeout(function() { window.location.href = getDashboardPath(demoUser.role); }, 1000);
    return false;
  }

  showToast('Invalid email or password. Try demo accounts or register first.', 'error');
  return false;
}

/* --- Quick Login (Demo) --- */
function quickLogin(role) {
  var user = DEMO_USERS[role];
  if (!user) return;
  setCurrentUser(user);
  showToast('Logged in as ' + user.name + '!', 'success');
  setTimeout(function() { window.location.href = getDashboardPath(role); }, 800);
}

/* --- Register Handler --- */
function handleRegister(e) {
  e.preventDefault();

  var name = document.getElementById('regName').value.trim();
  var email = document.getElementById('regEmail').value.trim();
  var phone = document.getElementById('regPhone').value.trim();
  var nid = document.getElementById('regNID').value.trim();
  var district = document.getElementById('regDistrict').value;
  var address = document.getElementById('regAddress').value.trim();
  var password = document.getElementById('regPassword').value;
  var confirmPassword = document.getElementById('regConfirmPassword').value;
  var role = document.getElementById('selectedRole').value;

  if (!name || !email || !phone || !nid || !district || !address || !password) {
    showToast('Please fill in all required fields', 'error');
    return false;
  }

  if (password.length < 8) {
    showToast('Password must be at least 8 characters', 'error');
    return false;
  }

  if (password !== confirmPassword) {
    showToast('Passwords do not match', 'error');
    return false;
  }

  // Phone validation (Bangladesh)
  if (!/^01[3-9]\d{8}$/.test(phone)) {
    showToast('Please enter a valid Bangladesh phone number', 'error');
    return false;
  }

  // Check existing users
  var users = JSON.parse(localStorage.getItem('agrilink_users') || '[]');
  if (users.find(function(u) { return u.email === email; })) {
    showToast('An account with this email already exists', 'error');
    return false;
  }

  // Save new user
  var newUser = {
    name: name,
    email: email,
    phone: phone,
    nid: nid,
    district: district,
    address: address,
    password: password,
    role: role,
    createdAt: new Date().toISOString()
  };

  // Save role-specific fields
  if (role === 'farmer') {
    newUser.farmSize = (document.getElementById('farmSize')?.value || '') + (document.getElementById('farmSize')?.value ? ' acres' : '');
    newUser.primaryCrops = document.getElementById('primaryCrops')?.value || '';
  } else if (role === 'wholesaler') {
    newUser.businessName = document.getElementById('wBusinessName')?.value || '';
    newUser.tradeLicense = document.getElementById('wTradeLicense')?.value || '';
  } else if (role === 'retailer') {
    newUser.shopName = document.getElementById('rShopName')?.value || '';
    newUser.tradeLicense = document.getElementById('rTradeLicense')?.value || '';
  } else if (role === 'officer') {
    newUser.officerId = document.getElementById('officerId')?.value || '';
    newUser.assignedArea = document.getElementById('assignedArea')?.value || '';
  }

  users.push(newUser);
  localStorage.setItem('agrilink_users', JSON.stringify(users));

  // Auto login — store full user data (excluding password)
  var sessionUser = { name: name, email: email, role: role, district: district, phone: phone, address: address, nid: nid };
  if (newUser.farmSize) sessionUser.farmSize = newUser.farmSize;
  if (newUser.primaryCrops) sessionUser.primaryCrops = newUser.primaryCrops;
  if (newUser.businessName) sessionUser.businessName = newUser.businessName;
  if (newUser.tradeLicense) sessionUser.tradeLicense = newUser.tradeLicense;
  if (newUser.shopName) sessionUser.shopName = newUser.shopName;
  if (newUser.officerId) sessionUser.officerId = newUser.officerId;
  if (newUser.assignedArea) sessionUser.assignedArea = newUser.assignedArea;
  setCurrentUser(sessionUser);
  showToast('Registration successful! Redirecting to dashboard...', 'success');
  setTimeout(function() { window.location.href = getDashboardPath(role); }, 1200);
  return false;
}

/* --- Role Selector --- */
function selectRole(el, role) {
  document.querySelectorAll('.role-option').forEach(function(r) { r.classList.remove('selected'); });
  el.classList.add('selected');
  document.getElementById('selectedRole').value = role;

  // Show/hide role-specific fields
  var fieldSections = ['farmerFields', 'wholesalerFields', 'retailerFields', 'officerFields'];
  fieldSections.forEach(function(id) {
    var section = document.getElementById(id);
    if (section) section.style.display = 'none';
  });

  var showId = role + 'Fields';
  var showSection = document.getElementById(showId);
  if (showSection) showSection.style.display = 'block';
}
