<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$input = getInput();
$settings = getSettings();
$tablesCount = (int)($settings['tables_count'] ?? 5);

function getReservations() {
    return readJson(RESERVATIONS_FILE) ?: [];
}

// حساب الطاولات المحجوزة في وقت معين (المعتمدة فقط)
function getBookedTables($date, $time) {
    $reservations = getReservations();
    $count = 0;
    foreach ($reservations as $r) {
        if ($r['date'] === $date && $r['time'] === $time && in_array($r['status'], ['pending', 'accepted'])) {
            $count++;
        }
    }
    return $count;
}

// GET
if ($method === 'GET') {
    $action = $_GET['action'] ?? 'list';

    // توفر الطاولات لتاريخ ووقت
    if ($action === 'availability') {
        $date = $_GET['date'] ?? '';
        $time = $_GET['time'] ?? '';
        if (!$date || !$time) {
            respond(['error' => 'التاريخ والوقت مطلوبان'], 400);
        }
        $booked = getBookedTables($date, $time);
        $available = max(0, $tablesCount - $booked);
        respond([
            'date' => $date,
            'time' => $time,
            'total_tables' => $tablesCount,
            'booked' => $booked,
            'available' => $available
        ]);
    }

    // قائمة الحجوزات (للمدير)
    if ($action === 'admin') {
        requireAuth();
        $list = getReservations();
        // الأحدث أولاً
        usort($list, function($a, $b) {
            return strcmp($b['created_at'] ?? '', $a['created_at'] ?? '');
        });
        respond(['reservations' => $list, 'tables_count' => $tablesCount]);
    }

    // افتراضي: لا نعرض كل الحجوزات للعامة
    respond(['error' => 'غير مسموح'], 403);
}

// POST - حجز جديد (من الزبون)
if ($method === 'POST') {
    $name  = trim($input['name'] ?? '');
    $phone = trim($input['phone'] ?? '');
    $date  = trim($input['date'] ?? '');
    $time  = trim($input['time'] ?? '');
    $guests = (int)($input['guests'] ?? 1);
    $note  = trim($input['note'] ?? '');

    if (!$name || !$phone || !$date || !$time) {
        respond(['error' => 'الاسم ورقم الهاتف والتاريخ والوقت مطلوبة'], 400);
    }

    $maxParty = (int)($settings['max_party_size'] ?? 8);
    if ($guests < 1 || $guests > $maxParty) {
        respond(['error' => "عدد الأشخاص يجب أن يكون بين 1 و $maxParty"], 400);
    }

    // التحقق من التوفر
    $booked = getBookedTables($date, $time);
    if ($booked >= $tablesCount) {
        respond(['error' => 'عذراً، لا توجد طاولات متاحة في هذا الوقت'], 400);
    }

    $reservations = getReservations();
    $newRes = [
        'id'         => bin2hex(random_bytes(4)),
        'name'       => $name,
        'phone'      => $phone,
        'date'       => $date,
        'time'       => $time,
        'guests'     => $guests,
        'note'       => $note,
        'status'     => 'pending', // pending | accepted | rejected | cancelled
        'created_at' => date('Y-m-d H:i:s')
    ];

    array_unshift($reservations, $newRes);
    // نحتفظ بآخر 200 حجز
    $reservations = array_slice($reservations, 0, 200);

    if (writeJson(RESERVATIONS_FILE, $reservations)) {
        respond(['success' => true, 'reservation' => $newRes, 'message' => 'تم إرسال طلب الحجز، بانتظار التأكيد']);
    }
    respond(['error' => 'فشل في الحفظ'], 500);
}

// PATCH - قبول / رفض / إلغاء (للمدير)
if ($method === 'PATCH') {
    requireAuth();
    $id = $input['id'] ?? '';
    $status = $input['status'] ?? '';

    if (!$id || !in_array($status, ['accepted', 'rejected', 'cancelled', 'pending'])) {
        respond(['error' => 'بيانات غير صحيحة'], 400);
    }

    $reservations = getReservations();
    $found = false;
    foreach ($reservations as &$r) {
        if ($r['id'] === $id) {
            // عند القبول، تحقق من التوفر مرة أخرى
            if ($status === 'accepted') {
                $booked = 0;
                foreach ($reservations as $other) {
                    if ($other['id'] !== $id && $other['date'] === $r['date'] && $other['time'] === $r['time'] && in_array($other['status'], ['pending', 'accepted'])) {
                        $booked++;
                    }
                }
                // الحجز الحالي pending يُحسب، لذا عند التحويل لـ accepted نحتاج جداول_count > booked (بدون حساب الحالي كـ accepted مزدوج)
                // أبسط: عدد accepted + pending الآخرين
                if ($booked >= $tablesCount) {
                    respond(['error' => 'لا يمكن القبول، الطاولات ممتلئة في هذا الوقت'], 400);
                }
            }
            $r['status'] = $status;
            $r['updated_at'] = date('Y-m-d H:i:s');
            $found = true;
            $updated = $r;
            break;
        }
    }

    if (!$found) respond(['error' => 'الحجز غير موجود'], 404);

    if (writeJson(RESERVATIONS_FILE, $reservations)) {
        respond(['success' => true, 'reservation' => $updated]);
    }
    respond(['error' => 'فشل التحديث'], 500);
}

// DELETE - حذف حجز
if ($method === 'DELETE') {
    requireAuth();
    $id = $input['id'] ?? ($_GET['id'] ?? '');
    if (!$id) respond(['error' => 'معرف مطلوب'], 400);

    $reservations = getReservations();
    $before = count($reservations);
    $reservations = array_values(array_filter($reservations, function($r) use ($id) {
        return $r['id'] !== $id;
    }));

    if (count($reservations) === $before) {
        respond(['error' => 'الحجز غير موجود'], 404);
    }

    if (writeJson(RESERVATIONS_FILE, $reservations)) {
        respond(['success' => true]);
    }
    respond(['error' => 'فشل الحذف'], 500);
}

respond(['error' => 'Method not allowed'], 405);
