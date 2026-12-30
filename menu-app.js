const FALLBACK_MENU = {
  categories: [
    { id: 'hot', name_ar: 'مشروبات ساخنة', name_en: 'Hot Drinks' },
    { id: 'cold', name_ar: 'مشروبات باردة', name_en: 'Cold Drinks' },
    { id: 'cocktails', name_ar: 'كوكتيلات', name_en: 'Cocktails' },
    { id: 'shisha', name_ar: 'أركيلة', name_en: 'Shisha' },
    { id: 'desserts', name_ar: 'حلويات', name_en: 'Desserts' }
  ],
  items: [
    { id: '1', category: 'hot', name_ar: 'إسبريسو', name_en: 'Espresso', desc_ar: 'قهوة إيطالية مركزة', desc_en: 'Strong Italian coffee', price: 15000, image: 'uploads/espresso.jpg', available: true },
    { id: '2', category: 'hot', name_ar: 'كابتشينو', name_en: 'Cappuccino', desc_ar: 'إسبريسو مع حليب رغوي', desc_en: 'Espresso with foamed milk', price: 20000, image: 'uploads/cappuccino.jpg', available: true },
    { id: '3', category: 'hot', name_ar: 'لاتيه', name_en: 'Latte', desc_ar: 'إسبريسو مع حليب كريمي', desc_en: 'Espresso with creamy milk', price: 22000, image: 'uploads/latte.jpg', available: true },
    { id: '4', category: 'cold', name_ar: 'آيس لاتيه', name_en: 'Iced Latte', desc_ar: 'لاتيه مثلج منعش', desc_en: 'Refreshing iced latte', price: 25000, image: 'uploads/iced_latte.jpg', available: true },
    { id: '5', category: 'cocktails', name_ar: 'موهيتو كيوي', name_en: 'Kiwi Mojito', desc_ar: 'كوكتيل كيوي منعش', desc_en: 'Refreshing kiwi cocktail', price: 30000, image: 'uploads/kiwi_mojito.jpg', available: true },
    { id: '6', category: 'shisha', name_ar: 'أركيلة تفاح', name_en: 'Apple Shisha', desc_ar: 'نكهة تفاح كلاسيكية', desc_en: 'Classic apple flavor', price: 50000, image: 'uploads/shisha_apple.jpg', available: true },
    { id: '7', category: 'shisha', name_ar: 'أركيلة عنب', name_en: 'Grape Shisha', desc_ar: 'نكهة عنب مميزة', desc_en: 'Premium grape flavor', price: 50000, image: 'uploads/shisha_grape.jpg', available: true },
    { id: '8', category: 'desserts', name_ar: 'ترليتشا بستاشيو', name_en: 'Pistachio Treliche', desc_ar: 'قشطوطة بنكهة الفستق', desc_en: 'Creamy pistachio dessert', price: 35000, image: 'uploads/pistachio.jpg', available: true },
    { id: '9', category: 'desserts', name_ar: 'ترليتشا لوتس', name_en: 'Lotus Treliche', desc_ar: 'قشطوطة بنكهة اللوتس', desc_en: 'Creamy lotus dessert', price: 35000, image: 'uploads/lotus.jpg', available: true }
  ]
};

const GRADIENTS = [
  'linear-gradient(145deg, #4a5d3a, #1a2214)',
  'linear-gradient(145deg, #5c7349, #2f3d26)',
  'linear-gradient(145deg, #3d4a30, #1a2214)',
  'linear-gradient(145deg, #556b42, #24301c)',
  'linear-gradient(145deg, #4a5d3a, #2a3520)',
  'linear-gradient(145deg, #5c7349, #1a2214)',
  'linear-gradient(145deg, #3d4a30, #2f3d26)',
  'linear-gradient(145deg, #556b42, #1a2214)',
  'linear-gradient(145deg, #4a5d3a, #24301c)'
];

const THANK_VARIANTS = [
  { emoji: '😊', anim: 'wave', ar: 'شكراً لطلبك!', en: 'Thank you!', sub_ar: 'طلبك قيد التحضير بكل حب', sub_en: 'Your order is being prepared with love' },
  { emoji: '🥰', anim: 'pulse-e', ar: 'يا سلام على ذوقك!', en: 'Great taste!', sub_ar: 'رح يوصلك الطلب طازج ودافي', sub_en: 'Fresh and warm, coming your way' },
  { emoji: '🎉', anim: 'float-e', ar: 'طلبك وصِل إلينا!', en: 'Order received!', sub_ar: 'نحضّره هلق... استنى لحظة', sub_en: 'Preparing it now... just a moment' },
  { emoji: '☕', anim: 'pulse-e', ar: 'قهوتك في الطريق!', en: 'Coffee on the way!', sub_ar: 'أحلى يوم يبدأ من نوفيلا', sub_en: 'The best day starts at Novella' },
  { emoji: '✨', anim: 'float-e', ar: 'تم استلام طلبك بنجاح', en: 'Order confirmed!', sub_ar: 'شكراً لثقتك بنوفيلا', sub_en: 'Thank you for trusting Novella' },
  { emoji: '🤗', anim: 'wave', ar: 'حابينك كتير!', en: 'We love you!', sub_ar: 'كل طلب عندنا قصة حب صغيرة', sub_en: 'Every order is a little love story' },
  { emoji: '💛', anim: 'pulse-e', ar: 'يسلمو إيديك!', en: 'Cheers!', sub_ar: 'استمتع... الباقي علينا', sub_en: 'Enjoy... we got the rest' }
];

const WELCOME_PHRASES = {
  ar: [
    'حيث تلتقي القهوة بالأناقة',
    'لحظات هادئة... نكهات راقية',
    'نوفيلا... ذوقك يليق فيك',
    'أهلاً بك في عالم القهوة الراقية'
  ],
  en: [
    'Where coffee meets elegance',
    'Quiet moments... refined flavors',
    'Novella... your taste, elevated',
    'Welcome to refined coffee culture'
  ]
};

let currentLang = 'ar';
let menuData = FALLBACK_MENU;
let activeCategory = null;
let currentItems = [];
let currentIndex = 0;
let cart = [];
let siteSettings = {};
let menuLoaded = false;

const tr = {
  ar: {
    brandSub: 'نوفيلا كافيه',
    add: 'أضف للطلب',
    cart: 'أصناف',
    order: 'اطلب الآن',
    loading: 'جاري تحميل المنيو...',
    currency: 'ل.س',
    added: 'تمت الإضافة',
    empty: 'لا توجد أصناف في هذا القسم',
    of: 'من',
    enter: 'ادخل المنيو',
    deliveryTitle: 'تواصل مع التوصيل',
    again: 'طلب جديد',
    noDelivery: 'أرقام التوصيل غير متوفرة حالياً'
  },
  en: {
    brandSub: 'Café & Lounge',
    add: 'Add to order',
    cart: 'items',
    order: 'Order now',
    loading: 'Loading menu...',
    currency: 'SYP',
    added: 'Added',
    empty: 'No items in this category',
    of: 'of',
    enter: 'Enter menu',
    deliveryTitle: 'Contact delivery',
    again: 'New order',
    noDelivery: 'Delivery numbers unavailable'
  }
};

function t(key) { return tr[currentLang][key]; }

function enterApp() {
  document.getElementById('welcome').classList.add('hide');
  setTimeout(function () {
    document.getElementById('welcome').style.display = 'none';
    document.getElementById('app').classList.add('show');
    if (!menuLoaded) {
      document.getElementById('loadingScreen').style.display = 'flex';
      loadMenu();
    }
  }, 500);
}

function toggleLang() {
  currentLang = currentLang === 'ar' ? 'en' : 'ar';
  document.body.classList.toggle('en', currentLang === 'en');
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
  document.getElementById('langBtn').textContent = currentLang === 'ar' ? 'EN' : 'عربي';
  document.getElementById('brandSub').textContent = t('brandSub');
  document.getElementById('addBtn').textContent = t('add');
  document.getElementById('cartLabel').textContent = t('cart');
  document.getElementById('orderBtn').textContent = t('order');
  document.getElementById('welcomeBtn').textContent = t('enter');
  document.getElementById('deliveryTitle').textContent = t('deliveryTitle');
  document.getElementById('thanksAgain').textContent = t('again');
  // random welcome phrase
  const phrases = WELCOME_PHRASES[currentLang];
  document.getElementById('welcomePhrase').textContent = phrases[Math.floor(Math.random() * phrases.length)];
  renderCategories();
  showItem(currentIndex, false);
  updateCartUI();
}

async function tryFetch(url) {
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data.items && data.items.length) return data;
  } catch (e) {}
  return null;
}

async function loadMenu() {
  let data = await tryFetch('api/menu.php');
  if (!data) data = await tryFetch('menu-data.json');
  if (!data) data = await tryFetch('data/menu.json');
  if (data) menuData = data;
  if (!menuData.items || !menuData.items.length) menuData = FALLBACK_MENU;
  menuData.items = menuData.items.filter(function (i) { return i.available !== false; });

  menuLoaded = true;
  document.getElementById('loadingScreen').classList.add('hide');
  setTimeout(function () { document.getElementById('loadingScreen').style.display = 'none'; }, 400);

  if (menuData.categories && menuData.categories.length) {
    activeCategory = menuData.categories[0].id;
  }
  renderCategories();
  loadCategory(activeCategory);
  createParticles();
  loadSiteSettings();
}

async function loadSiteSettings() {
  try {
    const res = await fetch('api/settings.php', { cache: 'no-store' });
    if (!res.ok) return;
    siteSettings = await res.json();
    if (siteSettings.cover_image) {
      const banner = document.getElementById('coverBanner');
      const img = document.getElementById('coverImg');
      if (banner && img) {
        img.src = siteSettings.cover_image;
        banner.style.display = 'block';
      }
    }
    if (siteSettings.footer_text) {
      const fn = document.getElementById('footerName');
      if (fn) fn.textContent = siteSettings.footer_text;
    }
  } catch (e) {}
}

function renderCategories() {
  const el = document.getElementById('cats');
  if (!menuData.categories) return;
  el.innerHTML = menuData.categories.map(function (cat) {
    const name = currentLang === 'ar' ? cat.name_ar : cat.name_en;
    const active = cat.id === activeCategory ? 'active' : '';
    return '<button class="cat-pill ' + active + '" data-id="' + cat.id + '">' + name + '</button>';
  }).join('');
  el.querySelectorAll('.cat-pill').forEach(function (btn) {
    btn.onclick = function () {
      activeCategory = btn.dataset.id;
      renderCategories();
      loadCategory(activeCategory);
    };
  });
}

function loadCategory(catId) {
  currentItems = menuData.items.filter(function (i) { return i.category === catId; });
  currentIndex = 0;
  renderThumbs();
  if (currentItems.length) {
    showItem(0, true);
  } else {
    document.getElementById('pName').textContent = t('empty');
    document.getElementById('pDesc').textContent = '';
    document.getElementById('pPrice').textContent = '';
    document.getElementById('pCounter').textContent = '';
    document.getElementById('heroImg').classList.remove('show');
  }
}

function renderThumbs() {
  const el = document.getElementById('thumbs');
  el.innerHTML = currentItems.map(function (item, i) {
    const name = currentLang === 'ar' ? item.name_ar : item.name_en;
    const grad = GRADIENTS[i % GRADIENTS.length];
    const bg = item.image
      ? 'background-image:url(' + item.image + ');background-size:cover;background-position:center'
      : 'background:' + grad;
    return '<div class="thumb ' + (i === currentIndex ? 'active' : '') + '" data-i="' + i + '">' +
      '<div class="thumb-circle" style="' + bg + '"></div>' +
      '<div class="thumb-label">' + name + '</div></div>';
  }).join('');
  el.querySelectorAll('.thumb').forEach(function (th) {
    th.onclick = function () {
      currentIndex = parseInt(th.dataset.i, 10);
      renderThumbs();
      showItem(currentIndex, true);
    };
  });
}

function showItem(index, animate) {
  if (!currentItems.length) return;
  const item = currentItems[index];
  const name = currentLang === 'ar' ? item.name_ar : item.name_en;
  const desc = currentLang === 'ar' ? (item.desc_ar || '') : (item.desc_en || '');
  const price = Number(item.price).toLocaleString() + ' ' + t('currency');
  const grad = GRADIENTS[index % GRADIENTS.length];
  const img = document.getElementById('heroImg');

  if (animate) {
    img.classList.remove('show', 'pulse');
    const info = document.getElementById('productInfo');
    info.querySelectorAll('.product-counter, .product-name, .product-desc, .product-price').forEach(function (el) {
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = '';
    });
  }

  setTimeout(function () {
    if (item.image) {
      img.style.backgroundImage = 'url(' + item.image + ')';
      img.style.backgroundSize = 'cover';
      img.style.backgroundPosition = 'center';
      img.style.backgroundColor = 'transparent';
    } else {
      img.style.backgroundImage = 'none';
      img.style.background = grad;
    }
    img.classList.add('show', 'pulse');
  }, animate ? 80 : 0);

  document.getElementById('pCounter').textContent = (index + 1) + ' ' + t('of') + ' ' + currentItems.length;
  document.getElementById('pName').textContent = name;
  document.getElementById('pDesc').textContent = desc;
  document.getElementById('pPrice').textContent = price;
}

function addCurrent() {
  if (!currentItems.length) return;
  const item = currentItems[currentIndex];
  const name = currentLang === 'ar' ? item.name_ar : item.name_en;
  const existing = cart.find(function (c) { return c.id === item.id; });
  if (existing) existing.qty++;
  else cart.push({ id: item.id, name: name, price: item.price, qty: 1 });
  updateCartUI();
  showToast(t('added') + ' ✓');
}

function updateCartUI() {
  const totalItems = cart.reduce(function (s, i) { return s + i.qty; }, 0);
  const totalPrice = cart.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
  document.getElementById('cartCount').textContent = totalItems;
  document.getElementById('cartTotal').textContent = totalPrice.toLocaleString() + ' ' + t('currency');
  document.getElementById('cartBar').classList.toggle('show', totalItems > 0);
}

function sendOrder() {
  if (!cart.length) return;
  // Build order summary (kept for future WhatsApp to kitchen)
  // Show thanks screen with random variant
  const variant = THANK_VARIANTS[Math.floor(Math.random() * THANK_VARIANTS.length)];
  const emojiEl = document.getElementById('thanksEmoji');
  emojiEl.textContent = variant.emoji;
  emojiEl.className = 'thanks-emoji ' + variant.anim;
  document.getElementById('thanksMsg').textContent = currentLang === 'ar' ? variant.ar : variant.en;
  document.getElementById('thanksSub').textContent = currentLang === 'ar' ? variant.sub_ar : variant.sub_en;

  // Delivery numbers
  const list = document.getElementById('deliveryList');
  const numbers = (siteSettings.delivery_numbers || []).filter(function (n) { return n.phone && String(n.phone).trim(); });
  if (numbers.length) {
    list.innerHTML = numbers.map(function (n) {
      const label = currentLang === 'ar' ? (n.label_ar || n.phone) : (n.label_en || n.phone);
      const phone = String(n.phone).replace(/[^0-9+]/g, '');
      // WhatsApp link
      const wa = 'https://wa.me/' + phone.replace(/^\+/, '');
      return '<a class="delivery-btn" href="' + wa + '" target="_blank" rel="noopener">' +
        '<span>' + label + '</span><span class="wa-icon">💬</span></a>';
    }).join('');
  } else {
    list.innerHTML = '<p class="delivery-empty">' + t('noDelivery') + '</p>';
  }

  document.getElementById('app').style.display = 'none';
  document.getElementById('cartBar').classList.remove('show');
  document.getElementById('thanksScreen').classList.add('show');
  cart = [];
  updateCartUI();
}

function backToMenu() {
  document.getElementById('thanksScreen').classList.remove('show');
  document.getElementById('app').style.display = 'block';
  document.getElementById('app').classList.add('show');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(function () { el.classList.remove('show'); }, 2000);
}

function createParticles() {
  const box = document.getElementById('particles');
  if (!box || box.children.length) return;
  for (let i = 0; i < 12; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.left = (20 + Math.random() * 60) + '%';
    p.style.bottom = (10 + Math.random() * 30) + '%';
    p.style.animationDelay = (Math.random() * 4) + 's';
    p.style.animationDuration = (3 + Math.random() * 3) + 's';
    box.appendChild(p);
  }
}

// Swipe
let swipeStartX = 0, swipeStartY = 0, isSwiping = false;
const stageEl = document.getElementById('stage');

function onSwipeStart(x, y) { swipeStartX = x; swipeStartY = y; isSwiping = true; }
function onSwipeEnd(x, y) {
  if (!isSwiping || !currentItems.length) return;
  isSwiping = false;
  const dx = x - swipeStartX, dy = y - swipeStartY;
  if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
  if (currentLang === 'ar') {
    if (dx > 0) currentIndex = Math.max(0, currentIndex - 1);
    else currentIndex = Math.min(currentItems.length - 1, currentIndex + 1);
  } else {
    if (dx < 0) currentIndex = Math.min(currentItems.length - 1, currentIndex + 1);
    else currentIndex = Math.max(0, currentIndex - 1);
  }
  renderThumbs();
  showItem(currentIndex, true);
}

stageEl.addEventListener('touchstart', function (e) {
  onSwipeStart(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
}, { passive: true });
stageEl.addEventListener('touchend', function (e) {
  onSwipeEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
}, { passive: true });
stageEl.addEventListener('mousedown', function (e) { onSwipeStart(e.clientX, e.clientY); });
window.addEventListener('mouseup', function (e) { if (isSwiping) onSwipeEnd(e.clientX, e.clientY); });

document.addEventListener('keydown', function (e) {
  if (!currentItems.length) return;
  if (e.key === 'ArrowLeft') {
    currentIndex = currentLang === 'ar'
      ? Math.min(currentItems.length - 1, currentIndex + 1)
      : Math.max(0, currentIndex - 1);
    renderThumbs(); showItem(currentIndex, true);
  } else if (e.key === 'ArrowRight') {
    currentIndex = currentLang === 'ar'
      ? Math.max(0, currentIndex - 1)
      : Math.min(currentItems.length - 1, currentIndex + 1);
    renderThumbs(); showItem(currentIndex, true);
  }
});

// Init language from device
if (navigator.language && navigator.language.startsWith('en')) {
  currentLang = 'en';
  document.body.classList.add('en');
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
  document.getElementById('langBtn').textContent = 'عربي';
  document.getElementById('brandSub').textContent = t('brandSub');
  document.getElementById('addBtn').textContent = t('add');
  document.getElementById('welcomeBtn').textContent = t('enter');
  const phrases = WELCOME_PHRASES.en;
  document.getElementById('welcomePhrase').textContent = phrases[Math.floor(Math.random() * phrases.length)];
} else {
  const phrases = WELCOME_PHRASES.ar;
  document.getElementById('welcomePhrase').textContent = phrases[Math.floor(Math.random() * phrases.length)];
}
