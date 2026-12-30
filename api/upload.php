<?php
require_once 'config.php';

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// رفع الصور يتطلب تسجيل دخول
if (empty($_SESSION['admin_logged_in'])) {
    respond(['error' => 'يجب تسجيل الدخول'], 401);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['error' => 'Method not allowed'], 405);
}

if (empty($_FILES['image'])) {
    respond(['error' => 'لم يتم اختيار صورة'], 400);
}

$file = $_FILES['image'];

if ($file['error'] !== UPLOAD_ERR_OK) {
    respond(['error' => 'فشل رفع الملف'], 400);
}

// التحقق من النوع
$allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mime = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);

if (!in_array($mime, $allowed)) {
    respond(['error' => 'نوع الملف غير مدعوم (jpg, png, webp)'], 400);
}

// حد الحجم 3MB
if ($file['size'] > 3 * 1024 * 1024) {
    respond(['error' => 'حجم الصورة كبير جداً (الحد 3 ميجا)'], 400);
}

$extMap = [
    'image/jpeg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp',
    'image/gif' => 'gif'
];
$ext = $extMap[$mime] ?? 'jpg';

$uploadDir = __DIR__ . '/../uploads/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$filename = date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
$dest = $uploadDir . $filename;

if (!move_uploaded_file($file['tmp_name'], $dest)) {
    respond(['error' => 'تعذر حفظ الصورة'], 500);
}

// المسار النسبي للاستخدام في الواجهة
$path = 'uploads/' . $filename;

respond([
    'success' => true,
    'path' => $path,
    'url' => $path
]);
