-- YÓKOSO Café - EST 2021 Menu
-- Run this after schema.sql to populate menu_items with the full drinks menu.
-- For existing database: TRUNCATE menu_items; then run the INSERTs below.

USE cafe;

-- Clear existing menu items (optional - comment out if you want to keep existing items)
TRUNCATE TABLE menu_items;

-- COFFEE (place images in assets/assets/img/ with these filenames)
INSERT INTO menu_items (name, category, price, description, image_url) VALUES
('Americano (Hot)', 'Coffee', 100.00, 'Rich espresso with hot water', 'assets/assets/img/americano_hot.png'),
('Americano (Iced)', 'Coffee', 110.00, 'Rich espresso with cold water', 'assets/assets/img/americano_iced.png'),
('Cappuccino (Hot)', 'Coffee', 120.00, 'Espresso with steamed milk foam', 'assets/assets/img/cappuccino_hot.png'),
('Latte (Hot)', 'Coffee', 120.00, 'Espresso with steamed milk', 'assets/assets/img/latte_hot.png'),
('Latte (Iced)', 'Coffee', 130.00, 'Espresso with cold milk', 'assets/assets/img/latte_iced.png'),
('Spanish (Hot)', 'Coffee', 135.00, 'Spanish-style coffee', 'assets/assets/img/spanish_hot.png'),
('Spanish (Iced)', 'Coffee', 145.00, 'Spanish-style iced coffee', 'assets/assets/img/spanish_iced.png'),
('Dark Choco (Hot)', 'Coffee', 145.00, 'Rich dark chocolate with espresso', 'assets/assets/img/dark_choco_hot.png'),
('Dark Choco (Iced)', 'Coffee', 155.00, 'Rich dark chocolate iced coffee', 'assets/assets/img/dark_choco_iced.png'),
('Caramel Latte (Hot)', 'Coffee', 145.00, 'Espresso with caramel and steamed milk', 'assets/assets/img/caramel_latte_hot.png'),
('Caramel Latte (Iced)', 'Coffee', 155.00, 'Espresso with caramel and cold milk', 'assets/assets/img/caramel_latte_iced.png'),
('Salted Caramel (Hot)', 'Coffee', 150.00, 'Espresso with salted caramel', 'assets/assets/img/salted_caramel_hot.png'),
('Salted Caramel (Iced)', 'Coffee', 160.00, 'Iced salted caramel coffee', 'assets/assets/img/salted_caramel_iced.png'),
('Dirty Matcha (Hot)', 'Coffee', 185.00, 'Matcha with espresso', 'assets/assets/img/dirty_matcha_hot.png'),
('Dirty Matcha (Iced)', 'Coffee', 195.00, 'Iced matcha with espresso', 'assets/assets/img/dirty_matcha_iced.png'),
('Sea Salt Latte (Iced)', 'Coffee', 155.00, 'Iced latte with sea salt', 'assets/assets/img/sea_salt_latte_iced.png'),
('Cafe Latik (Hot)', 'Coffee', 145.00, 'Filipino coconut caramel coffee', 'assets/assets/img/cafe_latik_hot.png'),
('Cafe Latik (Iced)', 'Coffee', 155.00, 'Iced Filipino coconut caramel coffee', 'assets/assets/img/cafe_latik_iced.png');

-- NON-COFFEE
INSERT INTO menu_items (name, category, price, description, image_url) VALUES
('Matcha', 'Non-Coffee', 165.00, 'Premium matcha green tea', 'assets/assets/img/matcha.png'),
('Chocolate Milky', 'Non-Coffee', 145.00, 'Rich chocolate milk', 'assets/assets/img/chocolate_milky.png'),
('Green Apple (Iced)', 'Non-Coffee', 135.00, 'Refreshing green apple drink', 'assets/assets/img/green_apple_iced.png'),
('Passionfruit (Iced)', 'Non-Coffee', 135.00, 'Tropical passionfruit drink', 'assets/assets/img/passionfruit_iced.png'),
('Mente Lychee (Iced)', 'Non-Coffee', 135.00, 'Mint and lychee refresher', 'assets/assets/img/mente_lychee_iced.png'),
('Pink Drink (Iced)', 'Non-Coffee', 150.00, 'Strawberry coconut refresher', 'assets/assets/img/pink_drink_iced.png');

-- BARISTA DRINKS (using existing images - barista_drink.png and perk_pak.png not in folder)
INSERT INTO menu_items (name, category, price, description, image_url) VALUES
('Drink that Barista will make', 'Barista Drinks', 150.00, 'Special drink made by the barista', 'assets/assets/img/chocolate_milky.png'),
('Perk Pak', 'Barista Drinks', 150.00, 'Barista special', 'assets/assets/img/matcha.png');
