/* =============================================
   البركة Dashboard JS
   ============================================= */

'use strict';

// ── Default password ─────────────────────────────
const DEFAULT_PASS = 'baraka2025';

// ── Default products ─────────────────────────────
const DEFAULT_PRODUCTS = [
  { id: 1, name: 'ربع فرخة بروست', category: 'وجبات', price: 140, description: 'ورك فرخة بروست + بطاطس + خبز + ثومية صغيرة + كاتشب', image: '' },
  { id: 2, name: 'وجبة ستربس (3 قطع)', category: 'وجبات', price: 155, description: 'بطاطس + خبز + ثومية + كاتشب', image: '' },
  { id: 3, name: 'وجبة ستربس (5 قطع)', category: 'وجبات', price: 215, description: 'بطاطس + خبز + ثومية + كاتشب', image: '' },
  { id: 4, name: 'وجبة البركة', category: 'وجبات', price: 240, description: 'نصف فرخة بروست + بطاطس + خبز + ثومية + كول سلو + كاتشب', image: '' },
  { id: 5, name: 'فتة', category: 'أطباق', price: 165, description: 'رز بسمتي + صوص من اختيارك + ستريس + علبة كول سلو', image: '' },
  { id: 6, name: 'بسمتيو', category: 'أطباق', price: 110, description: 'أرز بسمتي مع دجاج بروست وصوص من اختيارك', image: '' },
  { id: 7, name: 'كومبو', category: 'كومبو', price: 55, description: 'باكت بطاطس + مشروب', image: '' },
  { id: 8, name: 'قطعة ستربس', category: 'إضافات', price: 40, description: '', image: '' },
  { id: 9, name: 'أرز بسمتي', category: 'إضافات', price: 30, description: '', image: '' },
  { id: 10, name: 'باكت بطاطس', category: 'إضافات', price: 40, description: '', image: '' },
  { id: 11, name: 'ثومية كبير', category: 'إضافات', price: 40, description: '', image: '' },
  { id: 12, name: '1 عيش كبير', category: 'إضافات', price: 30, description: '', image: '' },
  { id: 13, name: 'كول سلو', category: 'إضافات', price: 20, description: '', image: '' },
  { id: 14, name: 'صوص باربيكيو', category: 'إضافات', price: 20, description: '', image: '' },
  { id: 15, name: 'صوص شيدر', category: 'إضافات', price: 5, description: '', image: '' },
  { id: 16, name: 'مياه', category: 'إضافات', price: 10, description: '', image: '' },
  { id: 17, name: 'صوص سويت تشيلي', category: 'إضافات', price: 30, description: '', image: '' },
  { id: 18, name: 'صوص رانش', category: 'إضافات', price: 30, description: '', image: '' },
  { id: 19, name: 'تشيزي فرايز', category: 'إضافات', price: 60, description: '', image: '' },
  { id: 20, name: 'مشروب', category: 'إضافات', price: 25, description: '', image: '' },
];

// ── Storage helpers ──────────────────────────────
function getProducts() {
  const stored = localStorage.getItem('baraka_products');
  if (stored) return JSON.parse(stored);
  localStorage.setItem('baraka_products', JSON.stringify(DEFAULT_PRODUCTS));
  return DEFAULT_PRODUCTS;
}
function saveProducts(products) {
  localStorage.setItem('baraka_products', JSON.stringify(products));
}
function getOrders() {
  return JSON.parse(localStorage.getItem('baraka_orders') || '[]');
}
function saveOrders(orders) {
  localStorage.setItem('baraka_orders', JSON.stringify(orders));
}
function getSettings() {
  return JSON.parse(localStorage.getItem('baraka_settings') || '{"deliveryFee":20,"restName":"البركة Fried Chicken","phone":"16099","password":"baraka2025"}');
}
function saveSettings(s) {
  localStorage.setItem('baraka_settings', JSON.stringify(s));
  localStorage.setItem('baraka_delivery_fee', s.deliveryFee);
}

// ── Auth ─────────────────────────────────────────
const loginGate  = document.getElementById('loginGate');
const dashboard  = document.getElementById('dashboard');
const loginForm  = document.getElementById('loginForm');
const loginErr   = document.getElementById('loginErr');
const logoutBtn  = document.getElementById('logoutBtn');

function isLoggedIn() {
  return sessionStorage.getItem('baraka_admin') === 'true';
}
function checkAuth() {
  if (isLoggedIn()) { showDashboard(); }
}
function showDashboard() {
  loginGate.style.display = 'none';
  dashboard.style.display = 'flex';
  initDashboard();
}

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const pass = document.getElementById('loginPass').value;
  const settings = getSettings();
  const correctPass = settings.password || DEFAULT_PASS;
  if (pass === correctPass) {
    sessionStorage.setItem('baraka_admin', 'true');
    loginErr.textContent = '';
    showDashboard();
  } else {
    loginErr.textContent = '❌ كلمة المرور غير صحيحة';
    document.getElementById('loginPass').value = '';
  }
});

logoutBtn.addEventListener('click', () => {
  if (confirm('هل تريد تسجيل الخروج؟')) {
    sessionStorage.removeItem('baraka_admin');
    location.reload();
  }
});

checkAuth();

// ── Sidebar toggle (mobile) ──────────────────────
const dashSidebar   = document.getElementById('dashSidebar');
const sidebarToggle = document.getElementById('sidebarToggle');
sidebarToggle.addEventListener('click', () => dashSidebar.classList.toggle('open'));

// ── Tab system ───────────────────────────────────
const tabs = document.querySelectorAll('.dsb-link');
const pageTitleEl = document.getElementById('pageTitle');
const tabTitles = { orders: 'الطلبات', products: 'المنتجات', 'add-product': 'إضافة منتج', settings: 'الإعدادات' };

function switchTab(tabId) {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  tabs.forEach(t => t.classList.remove('active'));
  const tabEl = document.getElementById(`tab-${tabId}`);
  if (tabEl) tabEl.classList.add('active');
  const tabBtn = document.querySelector(`[data-tab="${tabId}"]`);
  if (tabBtn) tabBtn.classList.add('active');
  pageTitleEl.textContent = tabTitles[tabId] || '';
  // Re-render relevant tab
  if (tabId === 'orders') renderOrders();
  if (tabId === 'products') renderProductsTable();
  if (tabId === 'settings') loadSettings();
}

tabs.forEach(tab => {
  tab.addEventListener('click', () => switchTab(tab.dataset.tab));
});

// ── Clock ─────────────────────────────────────────
function updateClock() {
  const now = new Date();
  document.getElementById('dtbTime').textContent = now.toLocaleTimeString('ar-EG');
}
setInterval(updateClock, 1000);
updateClock();

// ── ORDERS ───────────────────────────────────────
const ordersListEl  = document.getElementById('ordersList');
const orderFilterEl = document.getElementById('orderFilter');
const clearOrdersBtn = document.getElementById('clearOrdersBtn');

function renderOrders() {
  const orders = getOrders();
  const filter = orderFilterEl.value;
  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  // Stats
  document.getElementById('statTotal').textContent = orders.length;
  document.getElementById('statPending').textContent = orders.filter(o => o.status === 'pending').length;
  document.getElementById('statDone').textContent = orders.filter(o => o.status === 'done').length;
  document.getElementById('statRevenue').textContent = orders.reduce((s, o) => s + (o.total || 0), 0).toLocaleString('ar-EG');

  if (filtered.length === 0) {
    ordersListEl.innerHTML = '<div class="empty-state"><span>📋</span><p>لا توجد طلبات</p></div>';
    return;
  }

  ordersListEl.innerHTML = filtered.map(order => {
    const statusLabel = { pending: 'قيد التنفيذ', done: 'مكتملة', cancelled: 'ملغية' }[order.status] || order.status;
    const date = new Date(order.date);
    const dateStr = date.toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' });
    return `
      <div class="order-row" data-id="${order.id}">
        <div class="or-top">
          <div>
            <div class="or-id">#${String(order.id).slice(-6)}</div>
            <div class="or-name">${order.customer?.name || '—'} <span class="or-phone">📞 ${order.customer?.phone || '—'}</span></div>
          </div>
          <div style="display:flex;align-items:center;gap:10px">
            <span class="or-total">${order.total || 0} جنيه</span>
            <span class="or-status ${order.status}">${statusLabel}</span>
          </div>
        </div>
        <div class="or-bottom">
          <span class="or-date">🕒 ${dateStr}</span>
          <div class="or-actions" onclick="event.stopPropagation()">
            ${order.status !== 'done' ? `<button class="or-btn or-btn-done" onclick="setOrderStatus(${order.id},'done')">✅ مكتمل</button>` : ''}
            ${order.status !== 'cancelled' ? `<button class="or-btn or-btn-cancel" onclick="setOrderStatus(${order.id},'cancelled')">❌ إلغاء</button>` : ''}
            <button class="or-btn or-btn-del" onclick="deleteOrder(${order.id})">🗑</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Click to view detail
  ordersListEl.querySelectorAll('.order-row').forEach(row => {
    row.addEventListener('click', () => showOrderDetail(parseInt(row.dataset.id)));
  });
}

window.setOrderStatus = function(id, status) {
  const orders = getOrders();
  const order = orders.find(o => o.id === id);
  if (order) { order.status = status; saveOrders(orders); renderOrders(); showToast('تم تحديث حالة الطلب'); }
};
window.deleteOrder = function(id) {
  if (!confirm('هل تريد حذف هذا الطلب؟')) return;
  const orders = getOrders().filter(o => o.id !== id);
  saveOrders(orders);
  renderOrders();
  showToast('تم حذف الطلب');
};

clearOrdersBtn.addEventListener('click', () => {
  if (!confirm('هل تريد مسح جميع الطلبات؟ لا يمكن التراجع!')) return;
  saveOrders([]);
  renderOrders();
  showToast('تم مسح جميع الطلبات');
});

orderFilterEl.addEventListener('change', renderOrders);

// ── Order Detail Modal ────────────────────────────
const orderModalBg    = document.getElementById('orderModalBg');
const orderModalClose = document.getElementById('orderModalClose');
const orderDetailEl   = document.getElementById('orderDetail');

function showOrderDetail(id) {
  const order = getOrders().find(o => o.id === id);
  if (!order) return;
  const statusLabel = { pending: 'قيد التنفيذ', done: 'مكتملة', cancelled: 'ملغية' }[order.status] || order.status;
  const statusColor = { pending: 'rgba(245,158,11,0.15)', done: 'rgba(16,185,129,0.12)', cancelled: 'rgba(213,0,0,0.1)' }[order.status];
  const statusTextColor = { pending: '#F59E0B', done: '#10B981', cancelled: '#D50000' }[order.status];
  const date = new Date(order.date).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' });

  orderDetailEl.innerHTML = `
    <div class="od-head">
      <div class="od-id">رقم الطلب: #${String(order.id).slice(-8)}</div>
      <div class="od-status-badge" style="background:${statusColor};color:${statusTextColor}">${statusLabel}</div>
      <div style="font-size:0.8rem;color:var(--gray)">🕒 ${date}</div>
    </div>
    <div class="od-customer">
      <div class="od-cust-row"><strong>👤</strong> <span>${order.customer?.name || '—'}</span></div>
      <div class="od-cust-row"><strong>📞</strong> <span>${order.customer?.phone || '—'}</span></div>
      <div class="od-cust-row"><strong>📍</strong> <span>${order.customer?.address || '—'}</span></div>
      ${order.customer?.notes ? `<div class="od-cust-row"><strong>📝</strong> <span>${order.customer.notes}</span></div>` : ''}
    </div>
    <div class="od-items">
      <h4>🛒 الطلبات:</h4>
      ${(order.items || []).map(item => `
        <div class="od-item">
          <span>${item.name}${item.sauce ? ` (${item.sauce})` : ''} × ${item.qty}</span>
          <span>${item.price * item.qty} جنيه</span>
        </div>
      `).join('')}
    </div>
    <div class="od-totals">
      <div class="od-tot-row"><span>المجموع الفرعي</span><span>${order.subtotal || 0} جنيه</span></div>
      <div class="od-tot-row"><span>التوصيل</span><span>${order.deliveryFee || 0} جنيه</span></div>
      <div class="od-tot-row od-grand"><span>الإجمالي</span><span>${order.total || 0} جنيه</span></div>
    </div>
    ${order.status !== 'done' ? `
    <div class="od-actions">
      <button class="btn-dash-primary" onclick="setOrderStatus(${order.id},'done');closeOrderModal()">✅ تأكيد الإكمال</button>
      <button class="btn-dash-outline" onclick="setOrderStatus(${order.id},'cancelled');closeOrderModal()">❌ إلغاء الطلب</button>
    </div>` : ''}
  `;
  orderModalBg.classList.add('show');
}
function closeOrderModal() { orderModalBg.classList.remove('show'); }
orderModalClose.addEventListener('click', closeOrderModal);
orderModalBg.addEventListener('click', (e) => { if (e.target === orderModalBg) closeOrderModal(); });
window.closeOrderModal = closeOrderModal;

// ── PRODUCTS TABLE ───────────────────────────────
const catFilterEl = document.getElementById('catFilter');

function renderProductsTable() {
  const products = getProducts();
  const filter = catFilterEl.value;
  const filtered = filter === 'all' ? products : products.filter(p => p.category === filter);
  const tbody = document.getElementById('productsTbody');

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:32px;color:var(--gray)">لا توجد منتجات</td></tr>`;
    return;
  }
  tbody.innerHTML = filtered.map(p => `
    <tr>
      <td class="pt-name">${p.name}</td>
      <td><span class="pt-cat cat-${p.category}">${p.category}</span></td>
      <td class="pt-price">${p.price} ج</td>
      <td class="pt-desc" title="${p.description || ''}">${p.description || '—'}</td>
      <td class="pt-actions">
        <button class="pt-edit" onclick="openEditProduct(${p.id})">✏️ تعديل</button>
        <button class="pt-del" onclick="deleteProduct(${p.id})">🗑 حذف</button>
      </td>
    </tr>
  `).join('');
}

catFilterEl.addEventListener('change', renderProductsTable);

window.deleteProduct = function(id) {
  if (!confirm('هل تريد حذف هذا المنتج؟')) return;
  const products = getProducts().filter(p => p.id !== id);
  saveProducts(products);
  renderProductsTable();
  showToast('تم حذف المنتج');
};

// ── ADD PRODUCT ──────────────────────────────────
const productForm  = document.getElementById('productForm');
const pfSubmitBtn  = document.getElementById('pfSubmitBtn');
const pfCancelBtn  = document.getElementById('pfCancelBtn');
const addEditTitle = document.getElementById('addEditTitle');
let editingId = null;

productForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name  = document.getElementById('pfName').value.trim();
  const cat   = document.getElementById('pfCat').value;
  const price = parseInt(document.getElementById('pfPrice').value);
  const desc  = document.getElementById('pfDesc').value.trim();
  const image = document.getElementById('pfImage').value.trim();

  if (!name || !cat || !price) { showToast('⚠️ يرجى ملء الحقول المطلوبة'); return; }

  const products = getProducts();
  if (editingId) {
    const idx = products.findIndex(p => p.id === editingId);
    if (idx !== -1) products[idx] = { ...products[idx], name, category: cat, price, description: desc, image };
    editingId = null;
    addEditTitle.textContent = '➕ إضافة منتج جديد';
    pfSubmitBtn.textContent = '✅ إضافة المنتج';
    pfCancelBtn.style.display = 'none';
    showToast('✅ تم تعديل المنتج');
  } else {
    const newId = Math.max(0, ...products.map(p => p.id)) + 1;
    products.push({ id: newId, name, category: cat, price, description: desc, image });
    showToast('✅ تم إضافة المنتج');
  }
  saveProducts(products);
  productForm.reset();
  document.getElementById('editProductId').value = '';
});

pfCancelBtn.addEventListener('click', () => {
  editingId = null;
  productForm.reset();
  addEditTitle.textContent = '➕ إضافة منتج جديد';
  pfSubmitBtn.textContent = '✅ إضافة المنتج';
  pfCancelBtn.style.display = 'none';
});

// ── EDIT PRODUCT MODAL ───────────────────────────
const editModalBg    = document.getElementById('editModalBg');
const editModalClose = document.getElementById('editModalClose');
const editForm       = document.getElementById('editForm');

window.openEditProduct = function(id) {
  const p = getProducts().find(p => p.id === id);
  if (!p) return;
  document.getElementById('eId').value    = p.id;
  document.getElementById('eName').value  = p.name;
  document.getElementById('eCat').value   = p.category;
  document.getElementById('ePrice').value = p.price;
  document.getElementById('eDesc').value  = p.description || '';
  document.getElementById('eImage').value = p.image || '';
  editModalBg.classList.add('show');
};
editModalClose.addEventListener('click', () => editModalBg.classList.remove('show'));
editModalBg.addEventListener('click', (e) => { if (e.target === editModalBg) editModalBg.classList.remove('show'); });

editForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const id    = parseInt(document.getElementById('eId').value);
  const name  = document.getElementById('eName').value.trim();
  const cat   = document.getElementById('eCat').value;
  const price = parseInt(document.getElementById('ePrice').value);
  const desc  = document.getElementById('eDesc').value.trim();
  const image = document.getElementById('eImage').value.trim();

  if (!name || !price) { showToast('⚠️ تأكد من ملء الحقول'); return; }

  const products = getProducts();
  const idx = products.findIndex(p => p.id === id);
  if (idx !== -1) products[idx] = { id, name, category: cat, price, description: desc, image };
  saveProducts(products);
  editModalBg.classList.remove('show');
  renderProductsTable();
  showToast('✅ تم تعديل المنتج');
});

// ── SETTINGS ─────────────────────────────────────
const settingsForm = document.getElementById('settingsForm');

function loadSettings() {
  const s = getSettings();
  document.getElementById('sDeliveryFee').value = s.deliveryFee || 20;
  document.getElementById('sRestName').value    = s.restName || 'البركة Fried Chicken';
  document.getElementById('sPhone').value       = s.phone || '16099';
  renderQuickStats();
}

settingsForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const s = getSettings();
  s.deliveryFee = parseInt(document.getElementById('sDeliveryFee').value) || 20;
  s.restName    = document.getElementById('sRestName').value.trim();
  s.phone       = document.getElementById('sPhone').value.trim();
  const newPass = document.getElementById('sNewPass').value;
  if (newPass) s.password = newPass;
  saveSettings(s);
  document.getElementById('sNewPass').value = '';
  showToast('✅ تم حفظ الإعدادات');
});

function renderQuickStats() {
  const orders   = getOrders();
  const products = getProducts();
  const revenue  = orders.filter(o => o.status === 'done').reduce((s, o) => s + (o.total || 0), 0);
  const el = document.getElementById('quickStats');
  el.innerHTML = `
    <div class="qs-item"><span class="qs-lbl">إجمالي المنتجات</span><span class="qs-val">${products.length}</span></div>
    <div class="qs-item"><span class="qs-lbl">إجمالي الطلبات</span><span class="qs-val">${orders.length}</span></div>
    <div class="qs-item"><span class="qs-lbl">الطلبات المكتملة</span><span class="qs-val">${orders.filter(o => o.status === 'done').length}</span></div>
    <div class="qs-item"><span class="qs-lbl">إجمالي الإيرادات</span><span class="qs-val red">${revenue.toLocaleString('ar-EG')} جنيه</span></div>
    <div class="qs-item"><span class="qs-lbl">رسوم التوصيل</span><span class="qs-val">${getSettings().deliveryFee} جنيه</span></div>
  `;
}

// ── Toast ─────────────────────────────────────────
const toastEl = document.getElementById('dashToast');
let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
}

// ── Init ──────────────────────────────────────────
function initDashboard() {
  renderOrders();
  renderProductsTable();
  loadSettings();
  // Default to orders tab
  switchTab('orders');
}
