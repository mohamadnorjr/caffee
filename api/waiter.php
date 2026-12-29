<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$input = getInput();

// POST - طلب النادل (من صفحة QR المنفصلة)
if ($method === 'POST') {
    $table = trim($input['table'] ?? '');
    $note  = trim($input['note'] ?? '');

    if (!$table) {
        respond(['error' => 'رقم الطاولة مطلوب'], 400);
    }

    $notifications = readJson(NOTIF_FILE) ?: [];

    $newNotif = [
        'id'         => bin2hex(random_bytes(4)),
        'table'      => $table,
        'note'       => $note,
        'status'     => 'pending',
        'created_at' => date('Y-m-d H:i:s'),
        'time'       => date('H:i')
    ];

    array_unshift($notifications, $newNotif);
    $notifications = array_slice($notifications, 0, 50);

    if (writeJson(NOTIF_FILE, $notifications)) {
        $waLink = null;
        if (OWNER_WHATSAPP !== '') {
            $waMessage = "🔔 طلب نادل\nالطاولة: {$table}";
            if ($note) $waMessage .= "\nملاحظة: {$note}";
            $waLink = "https://wa.me/" . OWNER_WHATSAPP . "?text=" . urlencode($waMessage);
        }

        respond([
            'success' => true,
            'message' => 'تم إرسال طلب النادل',
            'whatsapp_link' => $waLink,
            'notification' => $newNotif
        ]);
    }

    respond(['error' => 'فشل في إرسال الطلب'], 500);
}

// GET - جلب الإشعارات (للمدير)
if ($method === 'GET') {
    if (session_status() === PHP_SESSION_NONE) session_start();
    $notifications = readJson(NOTIF_FILE) ?: [];
    respond(['notifications' => $notifications]);
}

// PATCH - تحديث حالة الإشعار
if ($method === 'PATCH') {
    $id = $input['id'] ?? '';
    $status = $input['status'] ?? 'done';

    if (!$id) respond(['error' => 'معرف الإشعار مطلوب'], 400);

    $notifications = readJson(NOTIF_FILE) ?: [];
    $found = false;

    foreach ($notifications as &$n) {
        if ($n['id'] === $id) {
            $n['status'] = $status;
            $found = true;
            break;
        }
    }

    if (!$found) respond(['error' => 'الإشعار غير موجود'], 404);

    if (writeJson(NOTIF_FILE, $notifications)) {
        respond(['success' => true]);
    }
    respond(['error' => 'فشل التحديث'], 500);
}

respond(['error' => 'Method not allowed'], 405);
