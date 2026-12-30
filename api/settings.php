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
        'welcome_phrase_ar', 'welcome_phrase_en',
        'address_ar', 'address_en', 'location_url', 'email',
        'footer_text', 'phone_display',
        'working_hours_ar', 'working_hours_en',
        'about_ar', 'about_en',
        'order_enabled', 'waiter_enabled', 'order_whatsapp',
        'delivery_numbers', 'thanks_phrases',
        'tables_count', 'max_party_size'
    ];

    foreach ($allowed as $key) {
        if (array_key_exists($key, $input)) {
            if (in_array($key, ['tables_count', 'max_party_size'])) {
                $settings[$key] = max(1, (int)$input[$key]);
            } elseif (in_array($key, ['order_enabled', 'waiter_enabled'])) {
                $settings[$key] = (bool)$input[$key];
            } else {
                $settings[$key] = $input[$key];
            }
        }
    }

    // Remove old fields if present
    unset($settings['cover_image']);

    if (writeJson(SETTINGS_FILE, $settings)) {
        respond(['success' => true, 'settings' => $settings]);
    }
    respond(['error' => 'فشل في الحفظ'], 500);
}

respond(['error' => 'Method not allowed'], 405);
