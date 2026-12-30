<?php
// ========== إعدادات نوفيلا ==========
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

define('DATA_DIR', __DIR__ . '/../data/');
define('MENU_FILE', DATA_DIR . 'menu.json');
define('ADMIN_FILE', DATA_DIR . 'admin.json');
define('NOTIF_FILE', DATA_DIR . 'notifications.json');
define('SETTINGS_FILE', DATA_DIR . 'settings.json');
define('RESERVATIONS_FILE', DATA_DIR . 'reservations.json');

// ============================================
// رقم واتساب صاحب الكافيه
// هذا الرقم يُعدَّل من هنا فقط (من الكود)
// المدير لا يستطيع تغييره من لوحة التحكم
// ============================================
define('OWNER_WHATSAPP', '');  // مثال: '963991628024'

function readJson($file) {
    if (!file_exists($file)) return null;
    $content = file_get_contents($file);
    return json_decode($content, true);
}

function writeJson($file, $data) {
    return file_put_contents($file, json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT)) !== false;
}

function getInput() {
    $input = file_get_contents('php://input');
    return json_decode($input, true) ?: [];
}

function respond($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function requireAuth() {
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
    if (empty($_SESSION['admin_logged_in'])) {
        respond(['error' => 'يجب تسجيل الدخول'], 401);
    }
}

function getSettings() {
    $s = readJson(SETTINGS_FILE);
    if (!$s) {
        $s = [
            'cafe_name_ar' => 'نوفيلا كافيه',
            'cafe_name_en' => 'Novella Café',
            'address_ar' => '',
            'address_en' => '',
            'phone_display' => '',
            'working_hours_ar' => '',
            'working_hours_en' => '',
            'tables_count' => 5,
            'reservation_slot_minutes' => 60,
            'max_party_size' => 8,
            'about_ar' => '',
            'about_en' => '',
            'cover_image' => '',
            'footer_text' => 'Novella',
            'delivery_numbers' => []
        ];
    }
    return $s;
}
