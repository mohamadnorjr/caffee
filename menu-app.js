const FALLBACK_MENU = {
  categories: [
    { id: 'hot', name_ar: 'مشروبات ساخنة', name_en: 'Hot Drinks' },
    { id: 'cold', name_ar: 'مشروبات باردة', name_en: 'Cold Drinks' },
    { id: 'cocktails', name_ar: 'كوكتيلات', name_en: 'Cocktails' },
    { id: 'shisha', name_ar: 'أركيلة', name_en: 'Shisha' },
    { id: 'desserts', name_ar: 'حلويات', name_en: 'Desserts' }
  ],
  items: [
    { id: '1', category: 'hot', name_ar: 'إسبريسو', name_en: 'Espresso', desc_ar: 'قهوة إيطالية مركزة', desc_en: 'Strong Italian coffee', price: 15000, available: true },
    { id: '2', category: 'hot', name_ar: 'كابتشينو', name_en: 'Cappuccino', desc_ar: 'إسبريسو مع حليب رغوي', desc_en: 'Espresso with foamed milk', price: 20000, available: true },
    { id: '3', category: 'hot', name_ar: 'لاتيه', name_en: 'Latte', desc_ar: 'إسبريسو مع حليب كريمي', desc_en: 'Espresso with creamy milk', price: 22000, available: true },
    { id: '4', category: 'cold', name_ar: 'آيس لاتيه', name_en: 'Iced Latte', desc_ar: 'لاتيه مثلج منعش', desc_en: 'Refreshing iced latte', price: 25000, available: true },
    { id: '5', category: 'cocktails', name_ar: 'موهيتو كيوي', name_en: 'Kiwi Mojito', desc_ar: 'كوكتيل كيوي منعش', desc_en: 'Refreshing kiwi cocktail', price: 30000, available: true },
    { id: '6', category: 'shisha', name_ar: 'أركيلة تفاح', name_en: 'Apple Shisha', desc_ar: 'نكهة تفاح كلاسيكية', desc_en: 'Classic apple flavor', price: 50000, available: true },
    { id: '7', category: 'shisha', name_ar: 'أركيلة عنب', name_en: 'Grape Shisha', desc_ar: 'نكهة عنب مميزة', desc_en: 'Premium grape flavor', price: 50000, available: true },
    { id: '8', category: 'desserts', name_ar: 'ترليتشا بستاشيو', name_en: 'Pistachio Treliche', desc_ar: 'قشطوطة بنكهة الفستق', desc_en: 'Creamy pistachio dessert', price: 35000, available: true },
    { id: '9', category: 'desserts', name_ar: 'ترليتشا لوتس', name_en: 'Lotus Treliche', desc_ar: 'قشطوطة بنكهة اللوتس', desc_en: 'Creamy lotus dessert', price: 35000, available: true }
  ]
};

const GRADIENTS = [
  'linear-gradient(145deg, #3d2b1f, #1a1008)',
  'linear-gradient(145deg, #4a3728, #2a1c12)',
  'linear-gradient(145deg, #5c4030, #2d1f14)',
  'linear-gradient(145deg, #2d4a3e, #1a2e26)',
  'linear-gradient(145deg, #3d2d4a, #1f1628)',
  'linear-gradient(145deg, #4a3d2d, #2a2218)',
  'linear-gradient(145deg, #2d3d4a, #162028)',
  'linear-gradient(145deg, #4a2d3d, #281620)',
  'linear-gradient(145deg, #3d4a2d, #202816)'
];

let currentLang = 'ar';
let menuData = FALLBACK_MENU;
let activeCategory = null;
let currentItems = [];
let currentIndex = 0;
let cart = [];

const tr = {
  ar: {
    brandSub: 'نوفيلا كافيه',
    reserve: 'حجز طاولة',
    add: 'أضف للطلب',
    cart: 'أصناف',
    order: 'اطلب الآن',
    loading: 'جاري تحميل المنيو...',
    currency: 'ل.س',
    added: 'تمت الإضافة',
    empty: 'لا توجد أصناف في هذا القسم',
    soon: 'قريباً...',
    of: 'من'
  },
  en: {
    brandSub: 'Café & Lounge',
    reserve: 'Reserve',
    add: 'Add to order',
    cart: 'items',
    order: 'Order now',
    loading: 'Loading menu...',
    currency: 'SYP',
    added: 'Added',
    empty: 'No items in this category',
    soon: 'Coming soon...',
    of: 'of'
  }
};

function t(key) { return tr[currentLang][key]; }

function toggleLang() {
  currentLang = currentLang === 'ar' ? 'en' : 'ar';
  document.body.classList.toggle('en', currentLang === 'en');
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
  document.getElementById('langBtn').textContent = currentLang === 'ar' ? 'EN' : 'عربي';
  document.getElementById('brandSub').textContent = t('brandSub');
  document.getElementById('btnReserve').textContent = t('reserve');
  document.getElementById('linkReserve').textContent = t('reserve');
  document.getElementById('addBtn').textContent = t('add');
  document.getElementById('cartLabel').textContent = t('cart');
  document.getElementById('orderBtn').textContent = t('order');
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
  menuData.items = menuData.items.filter(i => i.available !== false);

  document.getElementById('loadingScreen').classList.add('hide');
  setTimeout(() => { document.getElementById('loadingScreen').style.display = 'none'; }, 400);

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
    const s = await res.json();
    if (s.cover_image) {
      const banner = document.getElementById('coverBanner');
      const img = document.getElementById('coverImg');
      if (banner && img) {
        img.src = s.cover_image;
        banner.style.display = 'block';
      }
    }
    if (s.footer_text) {
      const fn = document.getElementById('footerName');
      if (fn) fn.textContent = s.footer_text;
    }
    if (s.cafe_name_ar || s.cafe_name_en) {
      // optional: could update brand
    }
  } catch (e) {}
}

function renderCategories() {
  const el = document.getElementById('cats');
  if (!menuData.categories) return;
  el.innerHTML = menuData.categories.map(cat => {
    const name = currentLang === 'ar' ? cat.name_ar : cat.name_en;
    const active = cat.id === activeCategory ? 'active' : '';
    return '<button class="cat-pill ' + active + '" data-id="' + cat.id + '">' + name + '</button>';
  }).join('');
  el.querySelectorAll('.cat-pill').forEach(btn => {
    btn.onclick = function () {
      activeCategory = btn.dataset.id;
      renderCategories();
      loadCategory(activeCategory);
    };
  });
}

function loadCategory(catId) {
  currentItems = menuData.items.filter(i => i.category === catId);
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
  el.innerHTML = currentItems.map((item, i) => {
    const name = currentLang === 'ar' ? item.name_ar : item.name_en;
    const grad = GRADIENTS[i % GRADIENTS.length];
    const bg = item.image
      ? 'background-image:url(' + item.image + ');background-size:cover;background-position:center'
      : 'background:' + grad;
    return '<div class="thumb ' + (i === currentIndex ? 'active' : '') + '" data-i="' + i + '">' +
      '<div class="thumb-circle" style="' + bg + '"></div>' +
      '<div class="thumb-label">' + name + '</div></div>';
  }).join('');
  el.querySelectorAll('.thumb').forEach(th => {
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
    info.querySelectorAll('.product-counter, .product-name, .product-desc, .product-price').forEach(el => {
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

  document.getElementById('pCounter').textContent =
    (index + 1) + ' ' + t('of') + ' ' + currentItems.length;
  document.getElementById('pName').textContent = name;
  document.getElementById('pDesc').textContent = desc;
  document.getElementById('pPrice').textContent = price;
}

function addCurrent() {
  if (!currentItems.length) return;
  const item = currentItems[currentIndex];
  const name = currentLang === 'ar' ? item.name_ar : item.name_en;
  const existing = cart.find(c => c.id === item.id);
  if (existing) existing.qty++;
  else cart.push({ id: item.id, name: name, price: item.price, qty: 1 });
  updateCartUI();
  showToast(t('added') + ' ✓');
}

function updateCartUI() {
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  const totalPrice = cart.reduce((s, i) => s + i.price * i.qty, 0);
  document.getElementById('cartCount').textContent = totalItems;
  document.getElementById('cartTotal').textContent = totalPrice.toLocaleString() + ' ' + t('currency');
  document.getElementById('cartBar').classList.toggle('show', totalItems > 0);
}

function sendOrder() {
  showToast(t('soon'));
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(function () { el.classList.remove('show'); }, 2000);
}

function createParticles() {
  const box = document.getElementById('particles');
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

// ===== سحب يمين/يسار (موبايل + ماوس) =====
let swipeStartX = 0;
let swipeStartY = 0;
let isSwiping = false;
const stageEl = document.getElementById('stage');

function onSwipeStart(x, y) {
  swipeStartX = x;
  swipeStartY = y;
  isSwiping = true;
}

function onSwipeEnd(x, y) {
  if (!isSwiping || !currentItems.length) return;
  isSwiping = false;
  const dx = x - swipeStartX;
  const dy = y - swipeStartY;
  // تجاهل إذا كان السحب عمودي أكثر من أفقي (تمرير الصفحة)
  if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;

  if (currentLang === 'ar') {
    // RTL: سحب لليمين = السابق، لليسار = التالي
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

// دعم السحب بالماوس أيضاً
stageEl.addEventListener('mousedown', function (e) {
  onSwipeStart(e.clientX, e.clientY);
});
window.addEventListener('mouseup', function (e) {
  if (isSwiping) onSwipeEnd(e.clientX, e.clientY);
});

// أسهم لوحة المفاتيح
document.addEventListener('keydown', function (e) {
  if (!currentItems.length) return;
  if (e.key === 'ArrowLeft') {
    currentIndex = currentLang === 'ar'
      ? Math.min(currentItems.length - 1, currentIndex + 1)
      : Math.max(0, currentIndex - 1);
    renderThumbs();
    showItem(currentIndex, true);
  } else if (e.key === 'ArrowRight') {
    currentIndex = currentLang === 'ar'
      ? Math.max(0, currentIndex - 1)
      : Math.min(currentItems.length - 1, currentIndex + 1);
    renderThumbs();
    showItem(currentIndex, true);
  }
});

if (navigator.language && navigator.language.startsWith('en')) {
  currentLang = 'en';
  document.body.classList.add('en');
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
  document.getElementById('langBtn').textContent = 'عربي';
  document.getElementById('brandSub').textContent = t('brandSub');
  document.getElementById('btnReserve').textContent = t('reserve');
  document.getElementById('addBtn').textContent = t('add');
}

loadMenu();
