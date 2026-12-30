const API = 'api';
let editingId = null;
let menuData = { categories: [], items: [] };

async function doLogin() {
  const login = document.getElementById('loginInput').value.trim();
  const password = document.getElementById('passwordInput').value;
  const res = await fetch(API + '/auth.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'login', login, password })
  });
  const data = await res.json();
  if (data.success) {
    showAdmin(data.name);
  } else {
    const e = document.getElementById('loginError');
    e.style.display = 'block';
    e.textContent = data.error || 'خطأ في الدخول';
  }
}

async function doLogout() {
  await fetch(API + '/auth.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'logout' })
  });
  location.reload();
}

function showAdmin(name) {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('adminScreen').style.display = 'block';
  document.getElementById('adminName').textContent = name || 'المدير';
  loadItems();
  loadNotifications();
  loadReservations();
  loadSettings();
  setInterval(() => { loadNotifications(); loadReservations(); }, 15000);
}

fetch(API + '/auth.php').then(r => r.json()).then(data => {
  if (data.logged_in) showAdmin(data.name);
});

document.getElementById('passwordInput').addEventListener('keypress', e => {
  if (e.key === 'Enter') doLogin();
});

function switchTab(tab) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelector('.tab[data-tab="' + tab + '"]').classList.add('active');
  ['menu', 'notifications', 'reservations', 'settings'].forEach(id => {
    document.getElementById('tab-' + id).style.display = id === tab ? 'block' : 'none';
  });
}

async function loadItems() {
  const res = await fetch(API + '/admin_items.php');
  menuData = await res.json();
  renderItems();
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
  for (const group of Object.values(grouped)) {
    if (!group.items.length) continue;
    html += '<h3 style="margin:20px 0 10px;color:#555">' + group.name + '</h3>';
    group.items.forEach(item => {
      const badge = item.available !== false
        ? '<span class="badge badge-available">متوفر</span>'
        : '<span class="badge badge-hidden">مخفي</span>';
      const thumb = item.image
        ? '<img src="' + item.image + '" alt="" style="width:48px;height:48px;object-fit:cover;border-radius:8px;margin-left:10px;flex-shrink:0" />'
        : '';
      html += '<div class="card"><div class="item-row"><div style="display:flex;align-items:center;gap:8px;flex:1;min-width:0">' +
        thumb + '<div class="item-info"><h3>' +
        item.name_ar + ' ' + badge + '</h3><div class="meta">' +
        (item.name_en || '') + ' • ' + Number(item.price).toLocaleString() +
        ' ل.س</div></div></div><div class="item-actions">' +
        '<button class="btn btn-outline btn-sm" onclick="editItem(\'' + item.id + '\')">تعديل</button>' +
        '<button class="btn btn-outline btn-sm" onclick="toggleItem(\'' + item.id + '\')">' +
        (item.available !== false ? 'إخفاء' : 'إظهار') + '</button>' +
        '<button class="btn btn-danger" onclick="deleteItem(\'' + item.id + '\')">حذف</button>' +
        '</div></div></div>';
    });
  }
  container.innerHTML = html;
}

function openAddModal() {
  editingId = null;
  document.getElementById('modalTitle').textContent = 'إضافة صنف جديد';
  document.getElementById('itemCategory').value = 'hot';
  ['itemNameAr', 'itemNameEn', 'itemDescAr', 'itemDescEn', 'itemPrice'].forEach(id => {
    document.getElementById(id).value = '';
  });
  clearItemImage();
  const fileInput = document.getElementById('itemImageFile');
  if (fileInput) fileInput.value = '';
  document.getElementById('itemModal').classList.add('show');
}

function editItem(id) {
  const item = menuData.items.find(i => i.id === id);
  if (!item) return;
  editingId = id;
  document.getElementById('modalTitle').textContent = 'تعديل الصنف';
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
  } else {
    clearItemImage();
  }
  const fileInput = document.getElementById('itemImageFile');
  if (fileInput) fileInput.value = '';
  document.getElementById('itemModal').classList.add('show');
}

function closeModal() {
  document.getElementById('itemModal').classList.remove('show');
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
  if (!data.name_ar || !data.price) {
    alert('الاسم والسعر مطلوبين');
    return;
  }

  // رفع صورة جديدة إن وُجدت
  const fileInput = document.getElementById('itemImageFile');
  if (fileInput && fileInput.files && fileInput.files[0]) {
    const uploaded = await uploadImage(fileInput.files[0]);
    if (uploaded) data.image = uploaded;
    else return;
  }

  let method = 'POST';
  if (editingId) {
    data.id = editingId;
    method = 'PUT';
  }
  const res = await fetch(API + '/admin_items.php', {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const result = await res.json();
  if (result.success) {
    closeModal();
    loadItems();
  } else {
    alert(result.error || 'خطأ');
  }
}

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
  const path = document.getElementById('itemImagePath');
  const prev = document.getElementById('itemImagePreview');
  const file = document.getElementById('itemImageFile');
  if (path) path.value = '';
  if (prev) prev.style.display = 'none';
  if (file) file.value = '';
}

async function deleteItem(id) {
  if (!confirm('هل أنت متأكد من الحذف؟')) return;
  const res = await fetch(API + '/admin_items.php', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id })
  });
  if ((await res.json()).success) loadItems();
}

async function toggleItem(id) {
  const res = await fetch(API + '/admin_items.php', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id })
  });
  if ((await res.json()).success) loadItems();
}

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
      : '<span class="badge badge-done">تم</span>';
    const border = n.status === 'pending' ? 'border-color:#e67e22;border-width:2px' : '';
    return '<div class="card" style="' + border + '"><div class="item-row"><div class="item-info">' +
      '<h3>طاولة <strong style="color:var(--waiter)">' + n.table + '</strong> ' + badge + '</h3>' +
      '<div class="meta">' + (n.note ? n.note + ' • ' : '') + (n.time || n.created_at) + '</div></div>' +
      '<div class="item-actions">' +
      (n.status === 'pending'
        ? '<button class="btn btn-success btn-sm" onclick="markDone(\'' + n.id + '\')">تم ✓</button>'
        : '') +
      '</div></div></div>';
  }).join('');
}

async function markDone(id) {
  await fetch(API + '/waiter.php', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, status: 'done' })
  });
  loadNotifications();
}

async function loadReservations() {
  try {
    const res = await fetch(API + '/reservations.php?action=admin');
    const data = await res.json();
    if (data.error) return;
    const list = data.reservations || [];
    renderReservations(list);
    const pending = list.filter(r => r.status === 'pending').length;
    const badge = document.getElementById('resBadge');
    badge.style.display = pending > 0 ? 'inline' : 'none';
    badge.textContent = pending;
  } catch (e) {}
}

function renderReservations(list) {
  const container = document.getElementById('resList');
  if (!list.length) {
    container.innerHTML = '<div class="empty-state">لا توجد حجوزات</div>';
    return;
  }
  const statusMap = {
    pending: '<span class="badge badge-pending">بانتظار</span>',
    accepted: '<span class="badge badge-accepted">مقبول</span>',
    rejected: '<span class="badge badge-rejected">مرفوض</span>',
    cancelled: '<span class="badge badge-hidden">ملغى</span>'
  };
  container.innerHTML = list.map(r => {
    const border = r.status === 'pending' ? 'border-color:#c9a86c;border-width:2px' : '';
    const actions = r.status === 'pending'
      ? '<button class="btn btn-success btn-sm" onclick="setResStatus(\'' + r.id + '\',\'accepted\')">قبول</button>' +
        '<button class="btn btn-danger" onclick="setResStatus(\'' + r.id + '\',\'rejected\')">رفض</button>'
      : '';
    return '<div class="card" style="' + border + '"><div class="item-row"><div class="item-info">' +
      '<h3>' + r.name + ' ' + (statusMap[r.status] || '') + '</h3>' +
      '<div class="meta">📅 ' + r.date + ' • 🕐 ' + r.time + ' • 👥 ' + r.guests +
      ' أشخاص<br>📞 ' + r.phone + (r.note ? ' • ' + r.note : '') + '</div></div>' +
      '<div class="item-actions">' + actions +
      '<button class="btn btn-outline btn-sm" onclick="deleteRes(\'' + r.id + '\')">حذف</button>' +
      '</div></div></div>';
  }).join('');
}

async function setResStatus(id, status) {
  const res = await fetch(API + '/reservations.php', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, status })
  });
  const data = await res.json();
  if (data.error) alert(data.error);
  loadReservations();
}

async function deleteRes(id) {
  if (!confirm('حذف هذا الحجز؟')) return;
  await fetch(API + '/reservations.php', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id })
  });
  loadReservations();
}

async function loadSettings() {
  try {
    const res = await fetch(API + '/settings.php');
    const s = await res.json();
    document.getElementById('s_name_ar').value = s.cafe_name_ar || '';
    document.getElementById('s_name_en').value = s.cafe_name_en || '';
    document.getElementById('s_address_ar').value = s.address_ar || '';
    document.getElementById('s_address_en').value = s.address_en || '';
    document.getElementById('s_phone').value = s.phone_display || '';
    document.getElementById('s_hours_ar').value = s.working_hours_ar || '';
    document.getElementById('s_hours_en').value = s.working_hours_en || '';
    document.getElementById('s_about_ar').value = s.about_ar || '';
    document.getElementById('s_about_en').value = s.about_en || '';
    document.getElementById('s_tables').value = s.tables_count || 5;
    document.getElementById('s_max_party').value = s.max_party_size || 8;
    const cover = s.cover_image || '';
    document.getElementById('s_cover').value = cover;
    if (cover) {
      document.getElementById('coverPreviewImg').src = cover;
      document.getElementById('coverPreview').style.display = 'block';
    } else {
      document.getElementById('coverPreview').style.display = 'none';
    }
    document.getElementById('s_footer').value = s.footer_text || 'Novella';
    const dels = s.delivery_numbers || [];
    document.getElementById('s_del1_label').value = (dels[0] && dels[0].label_ar) || '';
    document.getElementById('s_del1_phone').value = (dels[0] && dels[0].phone) || '';
    document.getElementById('s_del2_label').value = (dels[1] && dels[1].label_ar) || '';
    document.getElementById('s_del2_phone').value = (dels[1] && dels[1].phone) || '';
    document.getElementById('s_del3_label').value = (dels[2] && dels[2].label_ar) || '';
    document.getElementById('s_del3_phone').value = (dels[2] && dels[2].phone) || '';
  } catch (e) {}
}

async function saveSettings() {
  const data = {
    cafe_name_ar: document.getElementById('s_name_ar').value.trim(),
    cafe_name_en: document.getElementById('s_name_en').value.trim(),
    address_ar: document.getElementById('s_address_ar').value.trim(),
    address_en: document.getElementById('s_address_en').value.trim(),
    phone_display: document.getElementById('s_phone').value.trim(),
    working_hours_ar: document.getElementById('s_hours_ar').value.trim(),
    working_hours_en: document.getElementById('s_hours_en').value.trim(),
    about_ar: document.getElementById('s_about_ar').value.trim(),
    about_en: document.getElementById('s_about_en').value.trim(),
    tables_count: parseInt(document.getElementById('s_tables').value) || 5,
    max_party_size: parseInt(document.getElementById('s_max_party').value) || 8,
    cover_image: document.getElementById('s_cover').value || '',
    footer_text: document.getElementById('s_footer').value.trim() || 'Novella',
    delivery_numbers: [
      { label_ar: document.getElementById('s_del1_label').value.trim() || 'توصيل 1', label_en: 'Delivery 1', phone: document.getElementById('s_del1_phone').value.trim() },
      { label_ar: document.getElementById('s_del2_label').value.trim() || 'توصيل 2', label_en: 'Delivery 2', phone: document.getElementById('s_del2_phone').value.trim() },
      { label_ar: document.getElementById('s_del3_label').value.trim() || 'توصيل 3', label_en: 'Delivery 3', phone: document.getElementById('s_del3_phone').value.trim() }
    ].filter(function(n) { return n.phone; })
  };

  // رفع غلاف إن وُجد
  const coverFile = document.getElementById('s_cover_file');
  if (coverFile && coverFile.files && coverFile.files[0]) {
    const uploaded = await uploadImage(coverFile.files[0]);
    if (uploaded) data.cover_image = uploaded;
  }

  const res = await fetch(API + '/settings.php', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const result = await res.json();
  const msg = document.getElementById('settingsMsg');
  msg.style.display = 'block';
  if (result.success) {
    msg.style.color = '#27ae60';
    msg.textContent = '✓ تم حفظ الإعدادات';
  } else {
    msg.style.color = '#c0392b';
    msg.textContent = result.error || 'فشل الحفظ — تأكد من تسجيل الدخول';
  }
}


function clearCover() {
  document.getElementById('s_cover').value = '';
  document.getElementById('coverPreview').style.display = 'none';
  const f = document.getElementById('s_cover_file');
  if (f) f.value = '';
}
