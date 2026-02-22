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
$name = trim($input['name'] ?? '');
$price = floatval($input['price'] ?? 0);
$category = trim($input['category'] ?? '');
$description = trim($input['description'] ?? '');
$imageUrl = trim($input['image_url'] ?? '');
$stock = intval($input['stock'] ?? 10);

if (!$id || !$name || $price <= 0) {
    echo json_encode(['success' => false, 'message' => 'Invalid data']);
    exit;
}

try {
    $stmt = $pdo->prepare("UPDATE menu_items SET name = ?, category = ?, price = ?, description = ?, image_url = ?, stock = ? WHERE id = ?");
    $stmt->execute([$name, $category ?: null, $price, $description ?: null, $imageUrl ?: null, $stock, $id]);
    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}

