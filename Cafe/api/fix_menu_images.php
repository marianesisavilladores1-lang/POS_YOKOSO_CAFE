<?php
/**
 * Run once to add image_url to existing menu items that have none.
 * Visit: /api/fix_menu_images.php
 */
require_once __DIR__ . '/../config/db.php';

header('Content-Type: application/json');

$imageMap = [
    'Americano' => 'assets/assets/img/americano_hot.png',
    'Latte' => 'assets/assets/img/latte_hot.png',
    'Matcha Latte' => 'assets/assets/img/matcha.png',
    'Croissant' => 'assets/assets/img/logo.png',
];

try {
    $stmt = $pdo->query("SELECT id, name, image_url FROM menu_items WHERE image_url IS NULL OR image_url = ''");
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $updated = 0;
    foreach ($rows as $row) {
        $url = $imageMap[$row['name']] ?? 'assets/assets/img/logo.png';
        $pdo->prepare("UPDATE menu_items SET image_url = ? WHERE id = ?")->execute([$url, $row['id']]);
        $updated++;
    }
    echo json_encode(['success' => true, 'updated' => $updated, 'message' => "Updated $updated menu items with images"]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
