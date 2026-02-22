CREATE DATABASE IF NOT EXISTS cafe;
USE cafe;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    security_code VARCHAR(10) DEFAULT '0000'
);

CREATE TABLE menu_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50),
    price DECIMAL(10, 2) NOT NULL,
    description TEXT,
    image_url VARCHAR(255)
);

CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    total DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'completed') DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    menu_item_id INT NOT NULL,
    quantity INT DEFAULT 1,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
);

-- Default user (yokoso / 2021)
INSERT INTO users (username, password_hash, security_code) 
VALUES ('yokoso', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0000');

-- Sample menu items (with image_url)
INSERT INTO menu_items (name, category, price, description, image_url) VALUES
('Americano', 'Coffee', 100.00, 'Rich espresso with hot water', 'assets/assets/img/americano_hot.png'),
('Latte', 'Coffee', 120.00, 'Espresso with steamed milk', 'assets/assets/img/latte_hot.png'),
('Matcha Latte', 'Non-Coffee', 140.00, 'Premium matcha with milk', 'assets/assets/img/matcha.png'),
('Croissant', 'Food', 80.00, 'Buttery pastry', 'assets/assets/img/logo.png');