<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$menu = readJson(MENU_FILE) ?: ['categories' => [], 'items' => []];

// GET - جلب المنيو (للموقع)
if ($method === 'GET') {
    // فقط الأصناف المتوفرة
    $menu['items'] = array_values(array_filter($menu['items'], function($item) {
        return !isset($item['available']) || $item['available'] !== false;
    }));
    respond($menu);
}

respond(['error' => 'Method not allowed'], 405);
