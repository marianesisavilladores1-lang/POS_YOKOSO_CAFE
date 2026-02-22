<?php
/**
 * Run database upgrade - Visit once: /api/run_upgrade.php
 */
require_once __DIR__ . '/../config/db.php';

header('Content-Type: application/json');

$results = [];

// Core ALTER/ADD column upgrades
$alters = [
    "ALTER TABLE menu_items ADD COLUMN stock INT DEFAULT 10",
    "ALTER TABLE orders ADD COLUMN payment_method VARCHAR(20) DEFAULT 'cash'",
    "ALTER TABLE orders MODIFY COLUMN status VARCHAR(20) DEFAULT 'pending'",
    "ALTER TABLE users ADD COLUMN reset_token VARCHAR(64) NULL",
    "ALTER TABLE users ADD COLUMN reset_token_expires DATETIME NULL",
];

foreach ($alters as $sql) {
    try {
        $pdo->exec($sql);
        $results[] = ['ok' => $sql];
    } catch (PDOException $e) {
        if (strpos($e->getMessage(), 'Duplicate column') !== false || strpos($e->getMessage(), '1060') !== false) {
            $results[] = ['skipped' => 'Already exists'];
        } else {
            $results[] = ['error' => $e->getMessage()];
        }
    }
}

// Create inventory table for raw materials & supplies
$createInventory = "
CREATE TABLE IF NOT EXISTS inventory_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) DEFAULT 'Raw Material',
    quantity INT DEFAULT 0,
    unit VARCHAR(20) DEFAULT 'pcs',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)";
try {
    $pdo->exec($createInventory);
    $results[] = ['ok' => 'inventory_items table'];
} catch (PDOException $e) {
    $results[] = ['error' => $e->getMessage()];
}

// Normalise existing data
try {
    $pdo->exec("UPDATE orders SET payment_method = 'cash' WHERE payment_method IS NULL OR payment_method = ''");
} catch (PDOException $e) { }
try {
    $pdo->exec("UPDATE menu_items SET stock = COALESCE(stock, 10) WHERE stock IS NULL");
} catch (PDOException $e) { }

echo json_encode(['success' => true, 'results' => $results]);
