/* =============================================
   البركة Fried Chicken — App JS
   ============================================= */

'use strict';

// ── State ──────────────────────────────────────
let cart = JSON.parse(localStorage.getItem('baraka_cart') || '[]');
let deliveryFee = parseInt(localStorage.getItem('baraka_delivery_fee') || '20');

// ── DOM refs ────────────────────────────────────
const cartOverlay    = document.getElementById('cartOverlay');
const cartSidebar    = document.getElementById('cartSidebar');
const cartToggleBtn  = document.getElementById('cartToggle');
const cartCloseBtn   = document.getElementById('cartClose');
const cartCountEl    = document.getElementById('cartCount');
const csItemsEl      = document.getElementById('csItems');
const csEmptyEl      = document.getElementById('csEmpty');
const csFootEl       = document.getElementById('csFoot');
const csSubtotalEl   = document.getElementById('csSubtotal');
const csDeliveryEl   = document.getElementById('csDelivery');
const csTotalEl      = document.getElementById('csTotal');
const checkoutBtnEl  = document.getElementById('checkoutBtn');

const modalBg        = document.getElementById('modalBg');
const modalClose     = document.getElementById('modalClose');
const orderForm      = document.getElementById('orderForm');
const orderDone      = document.getElementById('orderDone');
const doneClose      = document.getElementById('doneClose');
const miniSummary    = document.getElementById('orderMiniSummary');
const toastEl        = document.getElementById('toast');
const toastMsg       = document.getElementById('toastMsg');

const navbar         = document.getElementById('navbar');
const hamburgerBtn   = document.getElementById('hamburgerBtn');
const navLinks       = document.getElementById('navLinks');

// ── Navbar scroll behaviour ─────────────────────
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

// ── Hamburger toggle ────────────────────────────
hamburgerBtn.addEventListener('click', () => {
  hamburgerBtn.classList.toggle('open');
  navLinks.classList.toggle('open');
});

// Close mobile menu on nav link click
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburgerBtn.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

// ── Image error handler — show CSS fallback ─────
document.querySelectorAll('.pcard-img img').forEach(img => {
  img.addEventListener('error', function() {
    this.classList.add('img-error');
    this.style.opacity = '0';
  });
  // If already broken (cached fail)
  if (img.complete && img.naturalWidth === 0) {
    img.classList.add('img-error');
    img.style.opacity = '0';
  }
});

// ── Sauce buttons ───────────────────────────────
document.querySelectorAll('.sauce-opts').forEach(group => {
  group.querySelectorAll('.s-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      group.querySelectorAll('.s-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
});

// ── Quantity controls on product cards ──────────
document.querySelectorAll('.pcard, .xcard').forEach(card => {
  const minus = card.querySelector('.qty-m');
  const plus  = card.querySelector('.qty-p');
  const num   = card.querySelector('.qty-n');
  if (!minus || !plus || !num) return;

  minus.addEventListener('click', () => {
    const val = parseInt(num.textContent);
    if (val > 1) num.textContent = val - 1;
  });
  plus.addEventListener('click', () => {
    const val = parseInt(num.textContent);
    if (val < 99) num.textContent = val + 1;
  });
});

// ── Add to Cart (product cards) ─────────────────
document.querySelectorAll('.add-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const card = btn.closest('[data-id]');
    if (!card) return;
    const id    = card.dataset.id;
    const name  = card.dataset.name;
    const price = parseInt(card.dataset.price);
    const qtyEl = card.querySelector('.qty-n');
    const qty   = qtyEl ? parseInt(qtyEl.textContent) : 1;

    // Get selected sauce if bowl
    let sauce = null;
    const activeSauce = card.querySelector('.s-btn.active');
    if (activeSauce) sauce = activeSauce.dataset.s;

    addToCart({ id, name, price, qty, sauce });
    showToast(`✅ تم إضافة ${name} للسلة`);

    // Reset qty
    if (qtyEl) qtyEl.textContent = '1';

    // Bounce animation
    btn.style.transform = 'scale(0.95)';
    setTimeout(() => btn.style.transform = '', 150);
  });
});

// ── Add to Cart (extra cards) ───────────────────
document.querySelectorAll('.xcard-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const card = btn.closest('[data-id]');
    if (!card) return;
    const id    = card.dataset.id;
    const name  = card.dataset.name;
    const price = parseInt(card.dataset.price);
    addToCart({ id, name, price, qty: 1, sauce: null });
    showToast(`✅ تم إضافة ${name} للسلة`);
  });
});

// ── Cart core functions ─────────────────────────
function addToCart(item) {
  // Check for existing item with same id + sauce
  const existing = cart.find(c => c.id === item.id && c.sauce === item.sauce);
  if (existing) {
    existing.qty += item.qty;
  } else {
    cart.push({ ...item });
  }
  saveCart();
  renderCart();
  updateCartCount();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  renderCart();
  updateCartCount();
}

function updateCartQty(index, delta) {
  cart[index].qty = Math.max(1, cart[index].qty + delta);
  saveCart();
  renderCart();
  updateCartCount();
}

function saveCart() {
  localStorage.setItem('baraka_cart', JSON.stringify(cart));
}

function getSubtotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function updateCartCount() {
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCountEl.textContent = total;
  cartCountEl.style.transform = 'scale(1.4)';
  setTimeout(() => cartCountEl.style.transform = '', 200);
}

function renderCart() {
  // Remove existing cart items (keep empty message)
  csItemsEl.querySelectorAll('.cart-item').forEach(el => el.remove());

  const subtotal = getSubtotal();
  const hasItems = cart.length > 0;

  csEmptyEl.style.display = hasItems ? 'none' : 'block';
  csFootEl.style.display  = hasItems ? 'block' : 'none';

  if (!hasItems) return;

  cart.forEach((item, idx) => {
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <div style="font-size:1.6rem">${itemEmoji(item.id)}</div>
      <div class="ci-name">
        ${item.name}
        ${item.sauce ? `<span class="ci-sauce">صوص: ${item.sauce}</span>` : ''}
      </div>
      <div class="ci-qty">
        <button class="ci-m" data-idx="${idx}" aria-label="تقليل">−</button>
        <span class="ci-n">${item.qty}</span>
        <button class="ci-p" data-idx="${idx}" aria-label="زيادة">+</button>
      </div>
      <span class="ci-price">${item.price * item.qty} ج</span>
      <button class="ci-del" data-idx="${idx}" aria-label="حذف">🗑</button>
    `;
    csItemsEl.appendChild(el);
  });

  // Bind cart item controls
  csItemsEl.querySelectorAll('.ci-m').forEach(btn => {
    btn.addEventListener('click', () => updateCartQty(parseInt(btn.dataset.idx), -1));
  });
  csItemsEl.querySelectorAll('.ci-p').forEach(btn => {
    btn.addEventListener('click', () => updateCartQty(parseInt(btn.dataset.idx), 1));
  });
  csItemsEl.querySelectorAll('.ci-del').forEach(btn => {
    btn.addEventListener('click', () => removeFromCart(parseInt(btn.dataset.idx)));
  });

  // Update summary
  csSubtotalEl.textContent = `${subtotal} جنيه`;
  csDeliveryEl.textContent = `${deliveryFee} جنيه`;
  csTotalEl.textContent    = `${subtotal + deliveryFee} جنيه`;
}

function itemEmoji(id) {
  const map = {
    '1':'🍗','2':'🍗','3':'🍗','4':'🍗','5':'🥣','6':'🥣','7':'🍟',
    'e1':'🍗','e2':'🍚','e3':'🍟','e4':'🧄','e5':'🍞','e6':'🥗',
    'e7':'🫙','e8':'🧀','e9':'💧','e10':'🌶️','e11':'🫙','e12':'🍟','e13':'🥤'
  };
  return map[String(id)] || '🍽️';
}

// ── Open / close cart ───────────────────────────
function openCart() {
  cartSidebar.classList.add('open');
  cartOverlay.classList.add('show');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  cartSidebar.classList.remove('open');
  cartOverlay.classList.remove('show');
  document.body.style.overflow = '';
}

cartToggleBtn.addEventListener('click', openCart);
cartCloseBtn.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

// ── Checkout ────────────────────────────────────
checkoutBtnEl.addEventListener('click', () => {
  closeCart();
  openCheckout();
});

function openCheckout() {
  buildMiniSummary();
  orderForm.style.display = 'flex';
  orderDone.style.display = 'none';
  modalBg.classList.add('show');
  document.body.style.overflow = 'hidden';
}
function closeCheckout() {
  modalBg.classList.remove('show');
  document.body.style.overflow = '';
}

modalClose.addEventListener('click', closeCheckout);
modalBg.addEventListener('click', (e) => {
  if (e.target === modalBg) closeCheckout();
});
doneClose.addEventListener('click', () => {
  closeCheckout();
  cart = [];
  saveCart();
  renderCart();
  updateCartCount();
});

function buildMiniSummary() {
  const subtotal = getSubtotal();
  let html = '<div style="margin-bottom:8px;font-weight:800;font-size:0.9rem;color:var(--dark)">📋 ملخص الطلب</div>';
  cart.forEach(item => {
    html += `<div class="oms-item"><span>${item.name}${item.sauce ? ` (${item.sauce})` : ''} × ${item.qty}</span><span>${item.price * item.qty} ج</span></div>`;
  });
  html += `<div class="oms-total"><span>الإجمالي</span><span style="color:var(--red)">${subtotal + deliveryFee} جنيه</span></div>`;
  miniSummary.innerHTML = html;
}

// ── Order form submit ───────────────────────────
orderForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name    = document.getElementById('fName').value.trim();
  const phone   = document.getElementById('fPhone').value.trim();
  const address = document.getElementById('fAddress').value.trim();
  const notes   = document.getElementById('fNotes').value.trim();

  let valid = true;
  [document.getElementById('fName'), document.getElementById('fPhone'), document.getElementById('fAddress')].forEach(field => {
    field.classList.remove('error');
    if (!field.value.trim()) { field.classList.add('error'); valid = false; }
  });
  if (!valid) { showToast('⚠️ يرجى ملء جميع الحقول المطلوبة'); return; }

  // Save order
  const order = {
    id: Date.now(),
    customer: { name, phone, address, notes },
    items: [...cart],
    subtotal: getSubtotal(),
    deliveryFee,
    total: getSubtotal() + deliveryFee,
    status: 'pending',
    date: new Date().toISOString()
  };
  const orders = JSON.parse(localStorage.getItem('baraka_orders') || '[]');
  orders.unshift(order);
  localStorage.setItem('baraka_orders', JSON.stringify(orders));

  orderForm.style.display = 'none';
  orderDone.style.display = 'block';
  orderForm.reset();
});

// ── Toast ────────────────────────────────────────
let toastTimer = null;
function showToast(msg) {
  toastMsg.textContent = msg;
  toastEl.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
}

// ── Scroll reveal ────────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => {
  // Force combo card visible immediately (no delay from lazy reveal)
  if (el.classList.contains('pcard-combo')) {
    el.classList.add('visible');
  } else {
    revealObserver.observe(el);
  }
});

// ── Smooth active nav link on scroll ────────────
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY + 100;
  sections.forEach(sec => {
    if (scrollY >= sec.offsetTop && scrollY < sec.offsetTop + sec.offsetHeight) {
      navItems.forEach(a => a.classList.remove('active'));
      const active = document.querySelector(`.nav-links a[href="#${sec.id}"]`);
      if (active) active.classList.add('active');
    }
  });
}, { passive: true });

// ── Disable right-click ──────────────────────────
document.addEventListener('contextmenu', (e) => e.preventDefault());

// ── Init ─────────────────────────────────────────
renderCart();
updateCartCount();

// Load delivery fee from dashboard settings
const savedFee = localStorage.getItem('baraka_delivery_fee');
if (savedFee) deliveryFee = parseInt(savedFee);
