<?php
require_once 'config.php';
session_start();

$method = $_SERVER['REQUEST_METHOD'];
$menu = readJson(MENU_FILE) ?: ['categories' => [], 'items' => []];
$input = getInput();

if ($method === 'GET') {
    respond($menu);
}

if ($method === 'POST') {
    if (empty($input['category']) || empty($input['name_ar']) || empty($input['price'])) {
        respond(['error' => 'الحقول المطلوبة ناقصة (التصنيف، الاسم، السعر)'], 400);
    }

    $newItem = [
        'id'         => bin2hex(random_bytes(4)),
        'category'   => $input['category'],
        'name_ar'    => $input['name_ar'],
        'name_en'    => $input['name_en'] ?? $input['name_ar'],
        'desc_ar'    => $input['desc_ar'] ?? '',
        'desc_en'    => $input['desc_en'] ?? '',
        'price'      => (int)$input['price'],
        'image'      => $input['image'] ?? '',
        'available'  => true
    ];

    $menu['items'][] = $newItem;

    if (writeJson(MENU_FILE, $menu)) {
        respond(['success' => true, 'item' => $newItem]);
    }
    respond(['error' => 'فشل في الحفظ'], 500);
}

if ($method === 'PUT') {
    $id = $input['id'] ?? '';
    if (!$id) respond(['error' => 'معرف الصنف مطلوب'], 400);

    $found = false;
    foreach ($menu['items'] as &$item) {
        if ($item['id'] === $id) {
            $item['category']  = $input['category']  ?? $item['category'];
            $item['name_ar']   = $input['name_ar']   ?? $item['name_ar'];
            $item['name_en']   = $input['name_en']   ?? $item['name_en'];
            $item['desc_ar']   = $input['desc_ar']   ?? $item['desc_ar'];
            $item['desc_en']   = $input['desc_en']   ?? $item['desc_en'];
            $item['price']     = isset($input['price']) ? (int)$input['price'] : $item['price'];
            if (array_key_exists('image', $input)) {
                $item['image'] = $input['image'];
            }
            $found = true;
            $updated = $item;
            break;
        }
    }

    if (!$found) respond(['error' => 'الصنف غير موجود'], 404);

    if (writeJson(MENU_FILE, $menu)) {
        respond(['success' => true, 'item' => $updated]);
    }
    respond(['error' => 'فشل في الحفظ'], 500);
}

if ($method === 'DELETE') {
    $id = $input['id'] ?? ($_GET['id'] ?? '');
    if (!$id) respond(['error' => 'معرف الصنف مطلوب'], 400);

    $before = count($menu['items']);
    $menu['items'] = array_values(array_filter($menu['items'], function($item) use ($id) {
        return $item['id'] !== $id;
    }));

    if (count($menu['items']) === $before) {
        respond(['error' => 'الصنف غير موجود'], 404);
    }

    if (writeJson(MENU_FILE, $menu)) {
        respond(['success' => true]);
    }
    respond(['error' => 'فشل في الحفظ'], 500);
}

if ($method === 'PATCH') {
    $id = $input['id'] ?? '';
    if (!$id) respond(['error' => 'معرف الصنف مطلوب'], 400);

    $found = false;
    foreach ($menu['items'] as &$item) {
        if ($item['id'] === $id) {
            $item['available'] = !($item['available'] ?? true);
            $found = true;
            $updated = $item;
            break;
        }
    }

    if (!$found) respond(['error' => 'الصنف غير موجود'], 404);

    if (writeJson(MENU_FILE, $menu)) {
        respond(['success' => true, 'item' => $updated]);
    }
    respond(['error' => 'فشل في الحفظ'], 500);
}

respond(['error' => 'Method not allowed'], 405);
