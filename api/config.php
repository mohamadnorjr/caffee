<?php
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

function readJson($file) {
    if (!file_exists($file)) return null;
    return json_decode(file_get_contents($file), true);
}

function writeJson($file, $data) {
    return file_put_contents($file, json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT)) !== false;
}

function getInput() {
    return json_decode(file_get_contents('php://input'), true) ?: [];
}

function respond($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function requireAuth() {
    if (session_status() === PHP_SESSION_NONE) session_start();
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
            'welcome_phrase_ar' => 'حيث تلتقي القهوة بالأناقة',
            'welcome_phrase_en' => 'Where coffee meets elegance',
            'address_ar' => '',
            'address_en' => '',
            'location_url' => '',
            'email' => '',
            'footer_text' => 'Novella Café',
            'phone_display' => '',
            'working_hours_ar' => '',
            'working_hours_en' => '',
            'about_ar' => '',
            'about_en' => '',
            'order_enabled' => true,
            'waiter_enabled' => true,
            'order_whatsapp' => '',
            'delivery_numbers' => [],
            'thanks_phrases' => [],
            'tables_count' => 5,
            'max_party_size' => 8
        ];
    }
    return $s;
}
