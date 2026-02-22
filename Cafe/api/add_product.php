<?php
require_once __DIR__ . '/../config/db.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true) ?? [];
$name = trim($input['name'] ?? '');
$price = floatval($input['price'] ?? 0);
$category = trim($input['category'] ?? '');
$description = trim($input['description'] ?? '');
$imageUrl = trim($input['image_url'] ?? '');
$stock = intval($input['stock'] ?? 10);

if (!$name || $price <= 0) {
    echo json_encode(['success' => false, 'message' => 'Name and price required']);
    exit;
}

try {
    $stmt = $pdo->prepare("INSERT INTO menu_items (name, category, price, description, image_url, stock) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute([$name, $category ?: null, $price, $description ?: null, $imageUrl ?: null, $stock]);
    echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
