<?php
require_once __DIR__ . '/../config/db.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true) ?? [];
$items = $input['items'] ?? []; // Gikan sa imong JS placeOrder()
$paymentMethod = in_array($input['payment_method'] ?? '', ['cash', 'gcash', 'card']) ? $input['payment_method'] : 'cash';
$taxRate = 0.08;

if (empty($items)) {
    echo json_encode(['success' => false, 'message' => 'No items in order']);
    exit;
}

try {
    $pdo->beginTransaction();

    // 1. Kalkulaha ang Total
    $subtotal = 0;
    foreach ($items as $item) {
        $subtotal += floatval($item['price']) * intval($item['quantity'] ?? 1);
    }
    $tax = $subtotal * $taxRate;
    $total = $subtotal + $tax;

    // 2. I-INSERT ang Order
    $stmt = $pdo->prepare("INSERT INTO orders (total, status, payment_method, created_at) VALUES (?, 'pending', ?, NOW())");
    $stmt->execute([$total, $paymentMethod]);
    $orderId = $pdo->lastInsertId();

    // 3. I-INSERT ang Order Items ug AUTO-DEDUCT Inventory
    $itemStmt = $pdo->prepare("INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES (?, ?, ?, ?)");
    
    // Gi-prepare ang deduction query para sa ingredients
    $stmtRecipe = $pdo->prepare("SELECT inventory_id, quantity_needed FROM recipes WHERE menu_item_id = ?");
    $updateInv = $pdo->prepare("UPDATE inventory SET quantity = quantity - ? WHERE id = ?");

    foreach ($items as $item) {
        $menuId = intval($item['id']);
        $qty = intval($item['quantity'] ?? 1);
        $price = floatval($item['price']);

        // Save sa order_items table
        $itemStmt->execute([$orderId, $menuId, $qty, $price]);

        // AUTO-DEDUCT INVENTORY BASE SA RECIPE
        $stmtRecipe->execute([$menuId]);
        $ingredients = $stmtRecipe->fetchAll(PDO::FETCH_ASSOC);

        foreach ($ingredients as $ing) {
            $deductAmount = floatval($ing['quantity_needed']) * $qty;
            $updateInv->execute([$deductAmount, $ing['inventory_id']]);
        }
    }

    $pdo->commit();

    // Kuhaa ang timestamp para sa receipt
    $stmt = $pdo->prepare("SELECT created_at FROM orders WHERE id = ?");
    $stmt->execute([$orderId]);
    $orderRow = $stmt->fetch(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'order_id' => (int)$orderId,
        'total' => $total,
        'subtotal' => $subtotal,
        'tax' => $tax,
        'payment_method' => $paymentMethod,
        'created_at' => $orderRow['created_at'] ?? date('Y-m-d H:i:s'),
        'items' => $items
    ]);

} catch (Exception $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
} 