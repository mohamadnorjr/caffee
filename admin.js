const API = 'api';
let editingId = null;
let editingCatId = null;
let menuData = { categories: [], items: [] };
let phrasesData = [];

async function doLogin() {
  const login = document.getElementById('loginInput').value.trim();
  const password = document.getElementById('passwordInput').value;
  const res = await fetch(API + '/auth.php', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'login', login, password })
  });
  const data = await res.json();
  if (data.success) showAdmin(data.name);
  else {
    const e = document.getElementById('loginError');
    e.style.display = 'block';
    e.textContent = data.error || 'خطأ';
  }
}

async function doLogout() {
  await fetch(API + '/auth.php', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'logout' })
  });
  location.reload();
}

function showAdmin() {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('adminScreen').style.display = 'block';
  loadItems();
  loadNotifications();
  loadSettings();
  setInterval(loadNotifications, 15000);
}

fetch(API + '/auth.php').then(r => r.json()).then(d => { if (d.logged_in) showAdmin(); });
document.getElementById('passwordInput').addEventListener('keypress', e => { if (e.key === 'Enter') doLogin(); });

function switchTab(tab) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelector('.tab[data-tab="' + tab + '"]').classList.add('active');
  ['menu', 'categories', 'notifications', 'settings'].forEach(id => {
    document.getElementById('tab-' + id).style.display = id === tab ? 'block' : 'none';
  });
  if (tab === 'categories') renderCats();
}

function toggleBtn(el) { el.classList.toggle('on'); }

// ===== MENU =====
async function loadItems() {
  const res = await fetch(API + '/admin_items.php');
  menuData = await res.json();
  fillCatSelect();
  renderItems();
  renderCats();
}

function fillCatSelect() {
  const sel = document.getElementById('itemCategory');
  sel.innerHTML = (menuData.categories || []).map(c =>
    '<option value="' + c.id + '">' + c.name_ar + '</option>'
  ).join('');
}

function renderItems() {
  const container = document.getElementById('itemsList');
  if (!menuData.items || !menuData.items.length) {
    container.innerHTML = '<div class="empty-state">لا يوجد أصناف</div>';
    return;
  }
  const grouped = {};
  (menuData.categories || []).forEach(cat => {
    grouped[cat.id] = { name: cat.name_ar, items: menuData.items.filter(i => i.category === cat.id) };
  });
  let html = '';
  Object.values(grouped).forEach(group => {
    if (!group.items.length) return;
    html += '<h3 style="margin:18px 0 10px;color:var(--gold);font-size:0.95rem">' + group.name + '</h3>';
    group.items.forEach(item => {
      const badge = item.available !== false
        ? '<span class="badge badge-on">متوفر</span>'
        : '<span class="badge badge-off">مخفي</span>';
      const thumb = item.image
        ? '<img src="' + item.image + '" style="width:48px;height:48px;object-fit:cover;border-radius:8px;flex-shrink:0" />'
        : '';
      html += '<div class="card"><div class="item-row"><div style="display:flex;align-items:center;gap:10px;flex:1;min-width:0">' +
        thumb + '<div class="item-info"><h3>' + item.name_ar + ' ' + badge + '</h3><div class="meta">' +
        (item.name_en || '') + ' • ' + Number(item.price).toLocaleString() + ' ل.س</div></div></div>' +
        '<div class="item-actions">' +
        '<button class="btn btn-outline btn-sm" onclick="editItem(\'' + item.id + '\')">تعديل</button>' +
        '<button class="btn btn-outline btn-sm" onclick="toggleItem(\'' + item.id + '\')">' +
        (item.available !== false ? 'إخفاء' : 'إظهار') + '</button>' +
        '<button class="btn btn-danger" onclick="deleteItem(\'' + item.id + '\')">حذف</button>' +
        '</div></div></div>';
    });
  });
  container.innerHTML = html;
}

function openAddModal() {
  editingId = null;
  document.getElementById('modalTitle').textContent = 'إضافة صنف';
  fillCatSelect();
  ['itemNameAr', 'itemNameEn', 'itemDescAr', 'itemDescEn', 'itemPrice'].forEach(id => {
    document.getElementById(id).value = '';
  });
  clearItemImage();
  document.getElementById('itemModal').classList.add('show');
}

function editItem(id) {
  const item = menuData.items.find(i => i.id === id);
  if (!item) return;
  editingId = id;
  document.getElementById('modalTitle').textContent = 'تعديل الصنف';
  fillCatSelect();
  document.getElementById('itemCategory').value = item.category;
  document.getElementById('itemNameAr').value = item.name_ar;
  document.getElementById('itemNameEn').value = item.name_en || '';
  document.getElementById('itemDescAr').value = item.desc_ar || '';
  document.getElementById('itemDescEn').value = item.desc_en || '';
  document.getElementById('itemPrice').value = item.price;
  if (item.image) {
    document.getElementById('itemImagePath').value = item.image;
    document.getElementById('itemImagePreviewImg').src = item.image;
    document.getElementById('itemImagePreview').style.display = 'block';
  } else clearItemImage();
  document.getElementById('itemImageFile').value = '';
  document.getElementById('itemModal').classList.add('show');
}

function closeModal() { document.getElementById('itemModal').classList.remove('show'); }

async function uploadImage(file) {
  const fd = new FormData();
  fd.append('image', file);
  try {
    const res = await fetch(API + '/upload.php', { method: 'POST', body: fd });
    const data = await res.json();
    if (data.success) return data.path;
    alert(data.error || 'فشل رفع الصورة');
    return null;
  } catch (e) {
    alert('خطأ في رفع الصورة');
    return null;
  }
}

function clearItemImage() {
  document.getElementById('itemImagePath').value = '';
  document.getElementById('itemImagePreview').style.display = 'none';
  document.getElementById('itemImageFile').value = '';
}

async function saveItem() {
  const data = {
    category: document.getElementById('itemCategory').value,
    name_ar: document.getElementById('itemNameAr').value.trim(),
    name_en: document.getElementById('itemNameEn').value.trim(),
    desc_ar: document.getElementById('itemDescAr').value.trim(),
    desc_en: document.getElementById('itemDescEn').value.trim(),
    price: document.getElementById('itemPrice').value,
    image: document.getElementById('itemImagePath').value || ''
  };
  if (!data.name_ar || !data.price) { alert('الاسم والسعر مطلوبين'); return; }
  const fileInput = document.getElementById('itemImageFile');
  if (fileInput.files && fileInput.files[0]) {
    const uploaded = await uploadImage(fileInput.files[0]);
    if (uploaded) data.image = uploaded; else return;
  }
  let method = 'POST';
  if (editingId) { data.id = editingId; method = 'PUT'; }
  const res = await fetch(API + '/admin_items.php', {
    method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  });
  const result = await res.json();
  if (result.success) { closeModal(); loadItems(); }
  else alert(result.error || 'خطأ');
}

async function deleteItem(id) {
  if (!confirm('حذف الصنف؟')) return;
  const res = await fetch(API + '/admin_items.php', {
    method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id })
  });
  if ((await res.json()).success) loadItems();
}

async function toggleItem(id) {
  const res = await fetch(API + '/admin_items.php', {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id })
  });
  if ((await res.json()).success) loadItems();
}

// ===== CATEGORIES =====
function renderCats() {
  const el = document.getElementById('catsList');
  if (!menuData.categories || !menuData.categories.length) {
    el.innerHTML = '<div class="empty-state">لا توجد تصنيفات</div>';
    return;
  }
  el.innerHTML = menuData.categories.map(c => {
    const count = (menuData.items || []).filter(i => i.category === c.id).length;
    return '<div class="card"><div class="item-row"><div class="item-info"><h3>' + c.name_ar +
      '</h3><div class="meta">' + (c.name_en || '') + ' • ' + count + ' أصناف • id: ' + c.id +
      '</div></div><div class="item-actions">' +
      '<button class="btn btn-outline btn-sm" onclick="editCat(\'' + c.id + '\')">تعديل</button>' +
      '<button class="btn btn-danger" onclick="deleteCat(\'' + c.id + '\')">حذف</button>' +
      '</div></div></div>';
  }).join('');
}

function openCatModal() {
  editingCatId = null;
  document.getElementById('catModalTitle').textContent = 'تصنيف جديد';
  document.getElementById('catNameAr').value = '';
  document.getElementById('catNameEn').value = '';
  document.getElementById('catModal').classList.add('show');
}

function editCat(id) {
  const c = menuData.categories.find(x => x.id === id);
  if (!c) return;
  editingCatId = id;
  document.getElementById('catModalTitle').textContent = 'تعديل التصنيف';
  document.getElementById('catNameAr').value = c.name_ar;
  document.getElementById('catNameEn').value = c.name_en || '';
  document.getElementById('catModal').classList.add('show');
}

function closeCatModal() { document.getElementById('catModal').classList.remove('show'); }

async function saveCat() {
  const name_ar = document.getElementById('catNameAr').value.trim();
  const name_en = document.getElementById('catNameEn').value.trim();
  if (!name_ar) { alert('الاسم مطلوب'); return; }
  let method = 'POST', body = { name_ar, name_en };
  if (editingCatId) { method = 'PUT'; body.id = editingCatId; }
  const res = await fetch(API + '/categories.php', {
    method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  const data = await res.json();
  if (data.success) { closeCatModal(); loadItems(); }
  else alert(data.error || 'خطأ');
}

async function deleteCat(id) {
  if (!confirm('حذف التصنيف؟')) return;
  const res = await fetch(API + '/categories.php', {
    method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id })
  });
  const data = await res.json();
  if (data.success) loadItems();
  else alert(data.error || 'خطأ');
}

// ===== WAITER =====
async function loadNotifications() {
  try {
    const res = await fetch(API + '/waiter.php');
    const data = await res.json();
    const list = data.notifications || [];
    renderNotifications(list);
    const pending = list.filter(n => n.status === 'pending').length;
    const badge = document.getElementById('notifBadge');
    badge.style.display = pending > 0 ? 'inline' : 'none';
    badge.textContent = pending;
  } catch (e) {}
}

function renderNotifications(list) {
  const container = document.getElementById('notifList');
  if (!list.length) {
    container.innerHTML = '<div class="empty-state">لا توجد طلبات نادل</div>';
    return;
  }
  container.innerHTML = list.map(n => {
    const badge = n.status === 'pending'
      ? '<span class="badge badge-pending">قيد الانتظار</span>'
      : '<span class="badge badge-on">تم</span>';
    return '<div class="card"><div class="item-row"><div class="item-info">' +
      '<h3>طاولة <strong style="color:var(--gold)">' + n.table + '</strong> ' + badge + '</h3>' +
      '<div class="meta">' + (n.note ? n.note + ' • ' : '') + (n.time || n.created_at) + '</div></div>' +
      '<div class="item-actions">' +
      (n.status === 'pending' ? '<button class="btn btn-success btn-sm" onclick="markDone(\'' + n.id + '\')">تم ✓</button>' : '') +
      '</div></div></div>';
  }).join('');
}

async function markDone(id) {
  await fetch(API + '/waiter.php', {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, status: 'done' })
  });
  loadNotifications();
}

// ===== SETTINGS =====
async function loadSettings() {
  try {
    const res = await fetch(API + '/settings.php');
    const s = await res.json();
    document.getElementById('s_name_ar').value = s.cafe_name_ar || '';
    document.getElementById('s_name_en').value = s.cafe_name_en || '';
    document.getElementById('s_welcome_ar').value = s.welcome_phrase_ar || '';
    document.getElementById('s_welcome_en').value = s.welcome_phrase_en || '';
    document.getElementById('s_about_ar').value = s.about_ar || '';
    document.getElementById('s_about_en').value = s.about_en || '';
    document.getElementById('tog_order').classList.toggle('on', s.order_enabled !== false);
    document.getElementById('tog_waiter').classList.toggle('on', s.waiter_enabled !== false);
    document.getElementById('s_order_wa').value = s.order_whatsapp || '';
    const dels = s.delivery_numbers || [];
    document.getElementById('s_del1_label').value = (dels[0] && dels[0].label_ar) || '';
    document.getElementById('s_del1_phone').value = (dels[0] && dels[0].phone) || '';
    document.getElementById('s_del2_label').value = (dels[1] && dels[1].label_ar) || '';
    document.getElementById('s_del2_phone').value = (dels[1] && dels[1].phone) || '';
    document.getElementById('s_del3_label').value = (dels[2] && dels[2].label_ar) || '';
    document.getElementById('s_del3_phone').value = (dels[2] && dels[2].phone) || '';
    document.getElementById('s_footer').value = s.footer_text || '';
    document.getElementById('s_address_ar').value = s.address_ar || '';
    document.getElementById('s_address_en').value = s.address_en || '';
    document.getElementById('s_location').value = s.location_url || '';
    document.getElementById('s_email').value = s.email || '';
    document.getElementById('s_phone').value = s.phone_display || '';
    document.getElementById('s_hours_ar').value = s.working_hours_ar || '';
    document.getElementById('s_hours_en').value = s.working_hours_en || '';
    phrasesData = s.thanks_phrases || [];
    renderPhrases();
  } catch (e) {}
}

function renderPhrases() {
  const el = document.getElementById('phrasesList');
  if (!phrasesData.length) {
    el.innerHTML = '<p class="hint">لا توجد عبارات — أضف عبارة</p>';
    return;
  }
  el.innerHTML = phrasesData.map((p, i) =>
    '<div class="phrase-card">' +
    '<div style="display:flex;gap:8px;margin-bottom:6px">' +
    '<input style="width:60px;margin:0" value="' + (p.emoji || '') + '" onchange="phrasesData[' + i + '].emoji=this.value" placeholder="😊" />' +
    '<button class="btn btn-danger btn-sm" onclick="phrasesData.splice(' + i + ',1);renderPhrases()">حذف</button></div>' +
    '<input style="margin-bottom:6px" value="' + (p.ar || '').replace(/"/g, '&quot;') + '" onchange="phrasesData[' + i + '].ar=this.value" placeholder="عبارة عربي" />' +
    '<input style="margin-bottom:6px" value="' + (p.en || '').replace(/"/g, '&quot;') + '" onchange="phrasesData[' + i + '].en=this.value" placeholder="English phrase" />' +
    '<input style="margin-bottom:6px" value="' + (p.sub_ar || '').replace(/"/g, '&quot;') + '" onchange="phrasesData[' + i + '].sub_ar=this.value" placeholder="وصف عربي" />' +
    '<input value="' + (p.sub_en || '').replace(/"/g, '&quot;') + '" onchange="phrasesData[' + i + '].sub_en=this.value" placeholder="English sub" />' +
    '</div>'
  ).join('');
}

function addPhrase() {
  phrasesData.push({ emoji: '😊', ar: '', en: '', sub_ar: '', sub_en: '' });
  renderPhrases();
}

async function saveSettings() {
  const data = {
    cafe_name_ar: document.getElementById('s_name_ar').value.trim(),
    cafe_name_en: document.getElementById('s_name_en').value.trim(),
    welcome_phrase_ar: document.getElementById('s_welcome_ar').value.trim(),
    welcome_phrase_en: document.getElementById('s_welcome_en').value.trim(),
    about_ar: document.getElementById('s_about_ar').value.trim(),
    about_en: document.getElementById('s_about_en').value.trim(),
    order_enabled: document.getElementById('tog_order').classList.contains('on'),
    waiter_enabled: document.getElementById('tog_waiter').classList.contains('on'),
    order_whatsapp: document.getElementById('s_order_wa').value.trim(),
    delivery_numbers: [
      { label_ar: document.getElementById('s_del1_label').value.trim() || 'توصيل 1', label_en: 'Delivery 1', phone: document.getElementById('s_del1_phone').value.trim() },
      { label_ar: document.getElementById('s_del2_label').value.trim() || 'توصيل 2', label_en: 'Delivery 2', phone: document.getElementById('s_del2_phone').value.trim() },
      { label_ar: document.getElementById('s_del3_label').value.trim() || 'توصيل 3', label_en: 'Delivery 3', phone: document.getElementById('s_del3_phone').value.trim() }
    ].filter(n => n.phone),
    footer_text: document.getElementById('s_footer').value.trim(),
    address_ar: document.getElementById('s_address_ar').value.trim(),
    address_en: document.getElementById('s_address_en').value.trim(),
    location_url: document.getElementById('s_location').value.trim(),
    email: document.getElementById('s_email').value.trim(),
    phone_display: document.getElementById('s_phone').value.trim(),
    working_hours_ar: document.getElementById('s_hours_ar').value.trim(),
    working_hours_en: document.getElementById('s_hours_en').value.trim(),
    thanks_phrases: phrasesData.filter(p => p.ar || p.en)
  };
  const res = await fetch(API + '/settings.php', {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  });
  const result = await res.json();
  const msg = document.getElementById('settingsMsg');
  msg.style.display = 'block';
  if (result.success) {
    msg.style.color = '#95d5b2';
    msg.textContent = '✓ تم حفظ الإعدادات';
  } else {
    msg.style.color = '#e07470';
    msg.textContent = result.error || 'فشل الحفظ';
  }
}
