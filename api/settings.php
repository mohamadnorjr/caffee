<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    respond(getSettings());
}

if ($method === 'PUT') {
    requireAuth();
    $input = getInput();
    $settings = getSettings();

    $allowed = [
        'cafe_name_ar', 'cafe_name_en',
        'address_ar', 'address_en',
        'phone_display',
        'working_hours_ar', 'working_hours_en',
        'tables_count', 'reservation_slot_minutes', 'max_party_size',
        'about_ar', 'about_en',
        'cover_image', 'footer_text',
        'delivery_numbers'
    ];

    foreach ($allowed as $key) {
        if (array_key_exists($key, $input)) {
            if (in_array($key, ['tables_count', 'reservation_slot_minutes', 'max_party_size'])) {
                $settings[$key] = max(1, (int)$input[$key]);
            } else {
                $settings[$key] = $input[$key];
            }
        }
    }

    if (writeJson(SETTINGS_FILE, $settings)) {
        respond(['success' => true, 'settings' => $settings]);
    }
    respond(['error' => 'فشل في الحفظ'], 500);
}

respond(['error' => 'Method not allowed'], 405);
