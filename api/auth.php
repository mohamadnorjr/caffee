<?php
require_once 'config.php';
session_start();

$method = $_SERVER['REQUEST_METHOD'];
$input = getInput();
$admin = readJson(ADMIN_FILE);

// POST - تسجيل الدخول
if ($method === 'POST' && isset($input['action']) && $input['action'] === 'login') {
    $login = trim($input['login'] ?? '');      // إيميل أو رقم هاتف
    $password = $input['password'] ?? '';

    if (!$login || !$password) {
        respond(['success' => false, 'error' => 'أدخل الإيميل/الرقم وكلمة المرور'], 400);
    }

    $validLogin = ($login === $admin['email'] || $login === $admin['phone']);
    $validPass  = ($password === $admin['password']);

    if ($validLogin && $validPass) {
        $_SESSION['admin_logged_in'] = true;
        $_SESSION['admin_name'] = $admin['name'];
        respond([
            'success' => true,
            'name' => $admin['name'],
            'message' => 'تم تسجيل الدخول بنجاح'
        ]);
    }

    respond(['success' => false, 'error' => 'بيانات الدخول غير صحيحة'], 401);
}

// POST - تسجيل الخروج
if ($method === 'POST' && isset($input['action']) && $input['action'] === 'logout') {
    session_destroy();
    respond(['success' => true]);
}

// GET - التحقق من الجلسة
if ($method === 'GET') {
    if (!empty($_SESSION['admin_logged_in'])) {
        respond([
            'logged_in' => true,
            'name' => $_SESSION['admin_name'] ?? 'مدير'
        ]);
    }
    respond(['logged_in' => false]);
}

respond(['error' => 'Method not allowed'], 405);
