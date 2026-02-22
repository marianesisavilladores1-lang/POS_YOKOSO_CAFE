<?php
require_once __DIR__ . '/../config/db.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true) ?? [];
$id = intval($input['id'] ?? 0);
$name = trim($input['name'] ?? ''); // Mao ni ang gikan sa JS
$category = trim($input['category'] ?? '');
$quantity = intval($input['quantity'] ?? 0);
$unit = trim($input['unit'] ?? 'pcs');

if (!$name) {
    echo json_encode(['success' => false, 'message' => 'Name is required']);
    exit;
}

try {
    // Sa sulod sa imong try-catch block:
if ($id > 0) {
    $stmt = $pdo->prepare("UPDATE inventory SET item_name = ?, category = ?, quantity = ?, unit = ? WHERE id = ?");
    $stmt->execute([$name, $category, $quantity, $unit, $id]);
} else {
    $stmt = $pdo->prepare("INSERT INTO inventory (item_name, category, quantity, unit) VALUES (?, ?, ?, ?)");
    $stmt->execute([$name, $category, $quantity, $unit]);
}
    echo json_encode(['success' => true, 'id' => $id]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}