<?php
require_once __DIR__ . '/../config/db.php';

header('Content-Type: application/json');

try {
    $stmt = $pdo->query("SELECT id, name, category, price, description, image_url, COALESCE(stock, 10) as stock FROM menu_items ORDER BY FIELD(category, 'Coffee', 'Non-Coffee', 'Barista Drinks'), name");
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($items);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
