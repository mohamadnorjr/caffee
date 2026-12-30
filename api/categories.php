<?php
require_once 'config.php';
session_start();
$method = $_SERVER['REQUEST_METHOD'];
$menu = readJson(MENU_FILE) ?: ['categories' => [], 'items' => []];
$input = getInput();

if ($method === 'GET') {
    respond(['categories' => $menu['categories'] ?? []]);
}

if ($method === 'POST') {
    requireAuth();
    $name_ar = trim($input['name_ar'] ?? '');
    $name_en = trim($input['name_en'] ?? $name_ar);
    if (!$name_ar) respond(['error' => 'الاسم بالعربي مطلوب'], 400);

    $id = preg_replace('/[^a-z0-9_]/', '', strtolower(
        preg_replace('/\s+/', '_', $input['id'] ?? bin2hex(random_bytes(3)))
    ));
    if (!$id) $id = bin2hex(random_bytes(3));

    // unique id
    foreach ($menu['categories'] as $c) {
        if ($c['id'] === $id) $id = $id . '_' . bin2hex(random_bytes(2));
    }

    $cat = ['id' => $id, 'name_ar' => $name_ar, 'name_en' => $name_en];
    $menu['categories'][] = $cat;

    if (writeJson(MENU_FILE, $menu)) {
        respond(['success' => true, 'category' => $cat]);
    }
    respond(['error' => 'فشل الحفظ'], 500);
}

if ($method === 'PUT') {
    requireAuth();
    $id = $input['id'] ?? '';
    if (!$id) respond(['error' => 'المعرف مطلوب'], 400);

    $found = false;
    foreach ($menu['categories'] as &$c) {
        if ($c['id'] === $id) {
            if (isset($input['name_ar'])) $c['name_ar'] = $input['name_ar'];
            if (isset($input['name_en'])) $c['name_en'] = $input['name_en'];
            $found = true;
            $updated = $c;
            break;
        }
    }
    if (!$found) respond(['error' => 'التصنيف غير موجود'], 404);

    if (writeJson(MENU_FILE, $menu)) {
        respond(['success' => true, 'category' => $updated]);
    }
    respond(['error' => 'فشل الحفظ'], 500);
}

if ($method === 'DELETE') {
    requireAuth();
    $id = $input['id'] ?? ($_GET['id'] ?? '');
    if (!$id) respond(['error' => 'المعرف مطلوب'], 400);

    // Check items using this category
    $hasItems = false;
    foreach ($menu['items'] as $item) {
        if (($item['category'] ?? '') === $id) { $hasItems = true; break; }
    }
    if ($hasItems) {
        respond(['error' => 'لا يمكن حذف تصنيف فيه أصناف. انقل الأصناف أولاً'], 400);
    }

    $before = count($menu['categories']);
    $menu['categories'] = array_values(array_filter($menu['categories'], function($c) use ($id) {
        return $c['id'] !== $id;
    }));
    if (count($menu['categories']) === $before) {
        respond(['error' => 'التصنيف غير موجود'], 404);
    }

    if (writeJson(MENU_FILE, $menu)) {
        respond(['success' => true]);
    }
    respond(['error' => 'فشل الحذف'], 500);
}

respond(['error' => 'Method not allowed'], 405);
