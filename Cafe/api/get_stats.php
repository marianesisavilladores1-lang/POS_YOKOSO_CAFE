<?php
require_once __DIR__ . '/../config/db.php';

header('Content-Type: application/json');

try {
    $today = date('Y-m-d');
    $totalOrders = $pdo->query("SELECT COUNT(*) FROM orders WHERE DATE(created_at) = '$today'")->fetchColumn();
    $pending = $pdo->query("SELECT COUNT(*) FROM orders WHERE status IN ('pending','preparing','ready')")->fetchColumn();
    $completed = $pdo->query("SELECT COUNT(*) FROM orders WHERE status = 'completed'")->fetchColumn();
    
    echo json_encode([
        'total_orders' => intval($totalOrders),
        'pending' => intval($pending),
        'completed' => intval($completed)
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
