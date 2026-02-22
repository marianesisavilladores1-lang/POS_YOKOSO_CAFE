<?php
require_once __DIR__ . '/../config/db.php';
header('Content-Type: application/json');

try {
    // Kinahanglan 'inventory' ang table name ug 'item_name' ang column base sa imong screenshot
    $stmt = $pdo->query("SELECT id, item_name, category, unit, quantity, min_stock FROM inventory ORDER BY item_name ASC");
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($items);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}