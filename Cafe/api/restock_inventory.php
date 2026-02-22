<?php
require_once __DIR__ . '/../config/db.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true) ?? [];
$itemId = intval($input['item_id'] ?? 0);
$quantity = intval($input['quantity'] ?? 0);

if (!$itemId || $quantity < 1) {
    echo json_encode(['success' => false, 'message' => 'Item ID and positive quantity required']);
    exit;
}

try {
    // GI-UPDATE: Gikan sa inventory_items -> inventory
    $stmt = $pdo->prepare("UPDATE inventory SET quantity = COALESCE(quantity, 0) + ? WHERE id = ?");
    $stmt->execute([$quantity, $itemId]);
    
    if ($stmt->rowCount() === 0) {
        echo json_encode(['success' => false, 'message' => 'Item not found']);
        exit;
    }
    
    $stmt = $pdo->prepare("SELECT quantity FROM inventory WHERE id = ?");
    $stmt->execute([$itemId]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    echo json_encode(['success' => true, 'quantity' => intval($row['quantity'])]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}