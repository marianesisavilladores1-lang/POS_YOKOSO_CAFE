<?php
require_once __DIR__ . '/../config/db.php';

header('Content-Type: application/json');

$id = isset($_GET['id']) ? intval($_GET['id']) : 0;
if (!$id) {
    echo json_encode(['error' => 'Order ID required']);
    exit;
}

try {
    $stmt = $pdo->prepare("
        SELECT o.id, o.total, o.status, o.payment_method, o.created_at
        FROM orders o WHERE o.id = ?
    ");
    $stmt->execute([$id]);
    $order = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$order) {
        echo json_encode(['error' => 'Order not found']);
        exit;
    }

    $stmt = $pdo->prepare("
        SELECT oi.quantity, oi.price, m.name
        FROM order_items oi
        JOIN menu_items m ON m.id = oi.menu_item_id
        WHERE oi.order_id = ?
    ");
    $stmt->execute([$id]);
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $subtotal = 0;
    foreach ($items as $i) {
        $subtotal += floatval($i['price']) * intval($i['quantity']);
    }
    $tax = $subtotal * 0.08;
    $order['items'] = $items;
    $order['subtotal'] = $subtotal;
    $order['tax'] = $tax;

    echo json_encode($order);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
