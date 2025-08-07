/*
  # Seed Sample Data for StyleHub

  1. Sample Categories
  2. Sample Products
  3. Sample Product Images
  4. Sample Product Variants
  5. Admin User Setup
*/

-- Insert sample categories
INSERT INTO categories (name, slug, description, image_url) VALUES
('Men''s Clothing', 'mens-clothing', 'Stylish clothing for men', 'https://images.pexels.com/photos/769733/pexels-photo-769733.jpeg'),
('Women''s Clothing', 'womens-clothing', 'Fashion-forward clothing for women', 'https://images.pexels.com/photos/3962294/pexels-photo-3962294.jpeg'),
('Shoes', 'shoes', 'Comfortable and stylish footwear', 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg'),
('Accessories', 'accessories', 'Complete your look with our accessories', 'https://images.pexels.com/photos/1464625/pexels-photo-1464625.jpeg'),
('Activewear', 'activewear', 'Performance clothing for active lifestyles', 'https://images.pexels.com/photos/2294361/pexels-photo-2294361.jpeg');

-- Insert sample products
WITH category_ids AS (
  SELECT id, slug FROM categories
)
INSERT INTO products (name, slug, description, short_description, price, compare_price, sku, category_id, brand, is_featured, quantity) VALUES
-- Men's Clothing
('Classic White T-Shirt', 'classic-white-tshirt', 'A timeless white t-shirt made from premium cotton. Perfect for everyday wear and layering.', 'Premium cotton white t-shirt', 29.99, 39.99, 'MEN-TS-001', (SELECT id FROM category_ids WHERE slug = 'mens-clothing'), 'StyleHub Essentials', true, 100),
('Denim Jacket', 'mens-denim-jacket', 'Classic denim jacket with a modern fit. Features button closure and chest pockets.', 'Modern fit denim jacket', 89.99, 119.99, 'MEN-JK-001', (SELECT id FROM category_ids WHERE slug = 'mens-clothing'), 'Urban Style', true, 50),
('Casual Chinos', 'mens-casual-chinos', 'Comfortable chino pants perfect for casual and semi-formal occasions.', 'Versatile chino pants', 59.99, 79.99, 'MEN-PT-001', (SELECT id FROM category_ids WHERE slug = 'mens-clothing'), 'Comfort Fit', false, 75),

-- Women's Clothing
('Floral Summer Dress', 'floral-summer-dress', 'Beautiful floral print dress perfect for summer occasions. Features a flattering A-line silhouette.', 'Elegant floral summer dress', 79.99, 99.99, 'WOM-DR-001', (SELECT id FROM category_ids WHERE slug = 'womens-clothing'), 'Bloom Fashion', true, 60),
('High-Waisted Jeans', 'womens-high-waisted-jeans', 'Flattering high-waisted jeans with a skinny fit. Made from stretch denim for comfort.', 'Comfortable skinny jeans', 69.99, 89.99, 'WOM-JN-001', (SELECT id FROM category_ids WHERE slug = 'womens-clothing'), 'Denim Co', true, 80),
('Silk Blouse', 'womens-silk-blouse', 'Elegant silk blouse perfect for professional and formal occasions.', 'Professional silk blouse', 99.99, 129.99, 'WOM-BL-001', (SELECT id FROM category_ids WHERE slug = 'womens-clothing'), 'Luxe Wear', false, 40),

-- Shoes
('White Sneakers', 'white-sneakers', 'Clean white sneakers perfect for casual wear. Features comfortable cushioning and durable construction.', 'Comfortable white sneakers', 89.99, 109.99, 'SHO-SN-001', (SELECT id FROM category_ids WHERE slug = 'shoes'), 'ComfortStep', true, 120),
('Leather Boots', 'leather-boots', 'Premium leather boots suitable for both casual and formal wear.', 'Versatile leather boots', 149.99, 199.99, 'SHO-BT-001', (SELECT id FROM category_ids WHERE slug = 'shoes'), 'Premium Leather', false, 45),

-- Accessories
('Leather Wallet', 'leather-wallet', 'Handcrafted leather wallet with multiple card slots and bill compartment.', 'Premium leather wallet', 49.99, 69.99, 'ACC-WL-001', (SELECT id FROM category_ids WHERE slug = 'accessories'), 'Leather Craft', false, 90),
('Sunglasses', 'classic-sunglasses', 'Stylish sunglasses with UV protection. Perfect for sunny days.', 'UV protection sunglasses', 79.99, 99.99, 'ACC-SG-001', (SELECT id FROM category_ids WHERE slug = 'accessories'), 'Sun Style', true, 70),

-- Activewear
('Performance T-Shirt', 'performance-tshirt', 'Moisture-wicking performance t-shirt perfect for workouts and active lifestyles.', 'Moisture-wicking athletic tee', 39.99, 49.99, 'ACT-TS-001', (SELECT id FROM category_ids WHERE slug = 'activewear'), 'Active Pro', true, 85),
('Yoga Pants', 'womens-yoga-pants', 'High-waisted yoga pants with four-way stretch fabric. Perfect for yoga and gym sessions.', 'Comfortable yoga leggings', 59.99, 79.99, 'ACT-YP-001', (SELECT id FROM category_ids WHERE slug = 'activewear'), 'Flex Fit', true, 95);

-- Insert product images
WITH product_data AS (
  SELECT id, slug FROM products
)
INSERT INTO product_images (product_id, url, alt_text, position) VALUES
-- Classic White T-Shirt
((SELECT id FROM product_data WHERE slug = 'classic-white-tshirt'), 'https://images.pexels.com/photos/8532616/pexels-photo-8532616.jpeg', 'Classic White T-Shirt Front View', 0),
((SELECT id FROM product_data WHERE slug = 'classic-white-tshirt'), 'https://images.pexels.com/photos/8532617/pexels-photo-8532617.jpeg', 'Classic White T-Shirt Side View', 1),

-- Denim Jacket
((SELECT id FROM product_data WHERE slug = 'mens-denim-jacket'), 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg', 'Denim Jacket Front View', 0),
((SELECT id FROM product_data WHERE slug = 'mens-denim-jacket'), 'https://images.pexels.com/photos/1040946/pexels-photo-1040946.jpeg', 'Denim Jacket Back View', 1),

-- Floral Summer Dress
((SELECT id FROM product_data WHERE slug = 'floral-summer-dress'), 'https://images.pexels.com/photos/3962294/pexels-photo-3962294.jpeg', 'Floral Summer Dress', 0),
((SELECT id FROM product_data WHERE slug = 'floral-summer-dress'), 'https://images.pexels.com/photos/3962295/pexels-photo-3962295.jpeg', 'Floral Summer Dress Detail', 1),

-- High-Waisted Jeans
((SELECT id FROM product_data WHERE slug = 'womens-high-waisted-jeans'), 'https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg', 'High-Waisted Jeans', 0),

-- White Sneakers
((SELECT id FROM product_data WHERE slug = 'white-sneakers'), 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg', 'White Sneakers', 0),
((SELECT id FROM product_data WHERE slug = 'white-sneakers'), 'https://images.pexels.com/photos/2529149/pexels-photo-2529149.jpeg', 'White Sneakers Side View', 1),

-- Sunglasses
((SELECT id FROM product_data WHERE slug = 'classic-sunglasses'), 'https://images.pexels.com/photos/1464625/pexels-photo-1464625.jpeg', 'Classic Sunglasses', 0),

-- Performance T-Shirt
((SELECT id FROM product_data WHERE slug = 'performance-tshirt'), 'https://images.pexels.com/photos/2294361/pexels-photo-2294361.jpeg', 'Performance T-Shirt', 0),

-- Yoga Pants
((SELECT id FROM product_data WHERE slug = 'womens-yoga-pants'), 'https://images.pexels.com/photos/4498155/pexels-photo-4498155.jpeg', 'Yoga Pants', 0);

-- Insert product variants (sizes and colors)
WITH product_data AS (
  SELECT id, slug FROM products
)
INSERT INTO product_variants (product_id, name, value, quantity) VALUES
-- T-Shirt sizes and colors
((SELECT id FROM product_data WHERE slug = 'classic-white-tshirt'), 'Size', 'XS', 15),
((SELECT id FROM product_data WHERE slug = 'classic-white-tshirt'), 'Size', 'S', 25),
((SELECT id FROM product_data WHERE slug = 'classic-white-tshirt'), 'Size', 'M', 30),
((SELECT id FROM product_data WHERE slug = 'classic-white-tshirt'), 'Size', 'L', 20),
((SELECT id FROM product_data WHERE slug = 'classic-white-tshirt'), 'Size', 'XL', 10),

-- Denim Jacket sizes
((SELECT id FROM product_data WHERE slug = 'mens-denim-jacket'), 'Size', 'S', 10),
((SELECT id FROM product_data WHERE slug = 'mens-denim-jacket'), 'Size', 'M', 15),
((SELECT id FROM product_data WHERE slug = 'mens-denim-jacket'), 'Size', 'L', 15),
((SELECT id FROM product_data WHERE slug = 'mens-denim-jacket'), 'Size', 'XL', 10),

-- Summer Dress sizes
((SELECT id FROM product_data WHERE slug = 'floral-summer-dress'), 'Size', 'XS', 10),
((SELECT id FROM product_data WHERE slug = 'floral-summer-dress'), 'Size', 'S', 15),
((SELECT id FROM product_data WHERE slug = 'floral-summer-dress'), 'Size', 'M', 20),
((SELECT id FROM product_data WHERE slug = 'floral-summer-dress'), 'Size', 'L', 10),
((SELECT id FROM product_data WHERE slug = 'floral-summer-dress'), 'Size', 'XL', 5),

-- Jeans sizes
((SELECT id FROM product_data WHERE slug = 'womens-high-waisted-jeans'), 'Size', '24', 8),
((SELECT id FROM product_data WHERE slug = 'womens-high-waisted-jeans'), 'Size', '26', 12),
((SELECT id FROM product_data WHERE slug = 'womens-high-waisted-jeans'), 'Size', '28', 15),
((SELECT id FROM product_data WHERE slug = 'womens-high-waisted-jeans'), 'Size', '30', 15),
((SELECT id FROM product_data WHERE slug = 'womens-high-waisted-jeans'), 'Size', '32', 12),
((SELECT id FROM product_data WHERE slug = 'womens-high-waisted-jeans'), 'Size', '34', 8),

-- Sneakers sizes
((SELECT id FROM product_data WHERE slug = 'white-sneakers'), 'Size', '7', 12),
((SELECT id FROM product_data WHERE slug = 'white-sneakers'), 'Size', '8', 15),
((SELECT id FROM product_data WHERE slug = 'white-sneakers'), 'Size', '9', 20),
((SELECT id FROM product_data WHERE slug = 'white-sneakers'), 'Size', '10', 18),
((SELECT id FROM product_data WHERE slug = 'white-sneakers'), 'Size', '11', 15),
((SELECT id FROM product_data WHERE slug = 'white-sneakers'), 'Size', '12', 10),

-- Yoga Pants sizes
((SELECT id FROM product_data WHERE slug = 'womens-yoga-pants'), 'Size', 'XS', 15),
((SELECT id FROM product_data WHERE slug = 'womens-yoga-pants'), 'Size', 'S', 20),
((SELECT id FROM product_data WHERE slug = 'womens-yoga-pants'), 'Size', 'M', 25),
((SELECT id FROM product_data WHERE slug = 'womens-yoga-pants'), 'Size', 'L', 20),
((SELECT id FROM product_data WHERE slug = 'womens-yoga-pants'), 'Size', 'XL', 15);