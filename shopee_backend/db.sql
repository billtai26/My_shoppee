CREATE DATABASE IF NOT EXISTS my_shoppee;
USE my_shoppee;

-- 1. Bảng Người dùng
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(191) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('buyer', 'seller', 'admin') NOT NULL DEFAULT 'buyer',
    full_name VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Bảng Gian hàng
CREATE TABLE shops (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    shop_name VARCHAR(255) NOT NULL,
    description TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Bảng Danh mục sản phẩm
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    parent_id INT NULL,
    FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- 4. Bảng Sản phẩm
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shop_id INT NOT NULL,
    category_id INT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    average_rating DECIMAL(3,2) DEFAULT 0.00,
    FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- 5. Bảng Biến thể sản phẩm (Màu sắc, kích cỡ, giá, kho)
CREATE TABLE product_variants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    sku VARCHAR(100) NOT NULL UNIQUE,
    color VARCHAR(50),
    size VARCHAR(50),
    price DECIMAL(12,2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 6. Bảng Giỏ hàng
CREATE TABLE carts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 7. Bảng Chi tiết giỏ hàng
CREATE TABLE cart_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cart_id INT NOT NULL,
    variant_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    deleted_at TIMESTAMP NULL DEFAULT NULL,
    FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE,
    FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE CASCADE
);

-- 8. Bảng Mã giảm giá (Voucher)
CREATE TABLE vouchers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shop_id INT NULL, -- NULL nếu là Voucher toàn sàn của Admin
    code VARCHAR(50) NOT NULL UNIQUE,
    type ENUM('fixed', 'percentage') NOT NULL,
    value DECIMAL(12,2) NOT NULL,
    min_order_value DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    usage_limit INT NOT NULL DEFAULT 10,
    expiry_date DATETIME NOT NULL,
    FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
);

-- 9. Bảng Đơn hàng
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    voucher_id INT NULL,
    total_price DECIMAL(12,2) NOT NULL,
    final_price DECIMAL(12,2) NOT NULL,
    status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') NOT NULL DEFAULT 'pending',
    shipping_address TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (voucher_id) REFERENCES vouchers(id) ON DELETE SET NULL
);

-- 10. Bảng Chi tiết đơn hàng
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    variant_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(12,2) NOT NULL, -- Giá snapshot lúc mua
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE CASCADE
);

-- 11. Bảng Đánh giá & Bình luận
CREATE TABLE reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    order_id INT NOT NULL,
    rating INT CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- 12. Bảng Thông báo
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

DELIMITER $$

CREATE PROCEDURE SeedShopeeData()
BEGIN
    DECLARE i INT DEFAULT 1;
    DECLARE current_cart_id INT;

    -- Tắt check khóa ngoại tạm thời để việc insert diện rộng diễn ra mượt mà nhất
    SET FOREIGN_KEY_CHECKS = 0;
    
    TRUNCATE TABLE notifications;
    TRUNCATE TABLE reviews;
    TRUNCATE TABLE order_items;
    TRUNCATE TABLE orders;
    TRUNCATE TABLE vouchers;
    TRUNCATE TABLE cart_items;
    TRUNCATE TABLE carts;
    TRUNCATE TABLE product_variants;
    TRUNCATE TABLE products;
    TRUNCATE TABLE categories;
    TRUNCATE TABLE shops;
    TRUNCATE TABLE users;

    SET FOREIGN_KEY_CHECKS = 1;

    -- 1. Chèn đúng 5 dòng dữ liệu cho bảng USERS
    INSERT INTO users (email, password, role, full_name) VALUES
    ('admin@shopee.clone', 'hash_password_1', 'admin', 'Hệ Thống Admin'),
    ('seller_a@gmail.com', 'hash_password_2', 'seller', 'Cửa Hàng Công Nghệ Official'),
    ('seller_b@gmail.com', 'hash_password_3', 'seller', 'Thời Trang HUTECH Shop'),
    ('buyer_an@gmail.com', 'hash_password_4', 'buyer', 'Nguyễn Văn An'),
    ('buyer_binh@gmail.com', 'hash_password_5', 'buyer', 'Trần Thị Bình');

    -- 2. Chèn dữ liệu cho SHOPS (tạo 2 shop tương ứng với 2 seller)
    INSERT INTO shops (user_id, shop_name, description) VALUES
    (2, 'TechZone Official', 'Chuyên thiết bị công nghệ, chuột gaming, laptop giá sinh viên'),
    (3, 'Fashionista HUTECH', 'Xu hướng thời trang unisex, áo thun năng động');

    -- 3. Chèn 100 dòng dữ liệu cho CATEGORIES
    SET i = 1;
    WHILE i <= 100 DO
        INSERT INTO categories (name, parent_id) 
        VALUES (CONCAT('Danh mục ngành hàng cấp ', i), NULL);
        SET i = i + 1;
    END WHILE;

    -- 4. Chèn 100 dòng dữ liệu cho PRODUCTS (Phân bổ ngẫu nhiên vào 2 shop)
    SET i = 1;
    WHILE i <= 100 DO
        INSERT INTO products (shop_id, category_id, name, description, average_rating) 
        VALUES (
            IF(i % 2 = 0, 1, 2), 
            FLOOR(1 + (RAND() * 99)), 
            CONCAT('Sản phẩm Shopee Mock - Mã số #', i), 
            CONCAT('Mô tả chi tiết và thông số kỹ thuật cho sản phẩm số ', i, '. Đảm bảo hàng chính hãng, hỗ trợ đổi trả trong vòng 7 ngày.'),
            ROUND(3.5 + (RAND() * 1.5), 2)
        );
        SET i = i + 1;
    END WHILE;

    -- 5. Chèn 100 dòng dữ liệu cho PRODUCT_VARIANTS (Mỗi biến thể trỏ tới 1 product)
    SET i = 1;
    WHILE i <= 100 DO
        INSERT INTO product_variants (product_id, sku, color, size, price, stock) 
        VALUES (
            i, 
            CONCAT('SKU-VAR-', i, '-', FLOOR(RAND()*1000)), 
            ELT(FLOOR(1 + (RAND() * 4)), 'Đỏ', 'Xanh', 'Đen', 'Trắng'),
            ELT(FLOOR(1 + (RAND() * 4)), 'S', 'M', 'L', 'XL'),
            ROUND(50000 + (RAND() * 1950000), -3), -- Giá từ 50k đến 2 triệu (đã làm tròn chục nghìn)
            FLOOR(10 + (RAND() * 200))
        );
        SET i = i + 1;
    END WHILE;

    -- 6. Tự động kích hoạt CARTS cho các Buyer & Seller (Tổng cộng 5 giỏ hàng tương ứng 5 users)
    INSERT INTO carts (user_id) VALUES (1), (2), (3), (4), (5);

    -- 7. Chèn 100 dòng dữ liệu cho CART_ITEMS (Phân bổ ngẫu nhiên vào 5 giỏ hàng)
    SET i = 1;
    WHILE i <= 100 DO
        INSERT INTO cart_items (cart_id, variant_id, quantity, deleted_at) 
        VALUES (
            FLOOR(1 + (RAND() * 5)), 
            FLOOR(1 + (RAND() * 99)), 
            FLOOR(1 + (RAND() * 3)),
            -- 80% sản phẩm nằm trong giỏ (NULL), 20% đã bị xóa mềm
            IF(i % 5 = 0, NOW(), NULL)
        );
        SET i = i + 1;
    END WHILE;

    -- 8. Chèn 100 dòng dữ liệu cho VOUCHERS
    SET i = 1;
    WHILE i <= 100 DO
        INSERT INTO vouchers (shop_id, code, type, value, min_order_value, usage_limit, expiry_date) 
        VALUES (
            IF(i % 5 = 0, NULL, IF(i % 2 = 0, 1, 2)), -- 20% voucher toàn sàn (NULL), còn lại của shop 1 và 2
            CONCAT('MÃ_GIẢM_GIÁ_', i), 
            IF(i % 2 = 0, 'fixed', 'percentage'),
            IF(i % 2 = 0, ROUND(10000 + (RAND() * 90000), -3), FLOOR(5 + (RAND() * 15))), -- fixed giảm từ 10k-100k, percentage giảm 5%-20%
            ROUND(100000 + (RAND() * 200000), -3),
            FLOOR(50 + (RAND() * 500)),
            DATE_ADD(NOW(), INTERVAL FLOOR(10 + (RAND() * 60)) DAY)
        );
        SET i = i + 1;
    END WHILE;

    -- 9. Chèn 100 dòng dữ liệu cho ORDERS (Do 2 Buyer số 4 và số 5 mua)
    SET i = 1;
    WHILE i <= 100 DO
        INSERT INTO orders (user_id, voucher_id, total_price, final_price, status, shipping_address) 
        VALUES (
            IF(i % 2 = 0, 4, 5),
            IF(i % 4 = 0, FLOOR(1 + (RAND() * 99)), NULL), -- 25% đơn hàng có áp voucher
            250000.00, 
            210000.00,
            ELT(FLOOR(1 + (RAND() * 5)), 'pending', 'processing', 'shipped', 'delivered', 'cancelled'),
            CONCAT('Số ', i, ' Đường Điện Biên Phủ, Phường 25, Quận Bình Thạnh, TP. Hồ Chí Minh')
        );
        SET i = i + 1;
    END WHILE;

    -- 10. Chèn 100 dòng dữ liệu cho ORDER_ITEMS
    SET i = 1;
    WHILE i <= 100 DO
        INSERT INTO order_items (order_id, variant_id, quantity, price) 
        VALUES (
            i, 
            FLOOR(1 + (RAND() * 99)), 
            FLOOR(1 + (RAND() * 4)),
            ROUND(75000 + (RAND() * 500000), -3)
        );
        SET i = i + 1;
    END WHILE;

    -- 11. Chèn 100 dòng dữ liệu cho REVIEWS (Đánh giá ngẫu nhiên của user cho các sản phẩm)
    SET i = 1;
    WHILE i <= 100 DO
        INSERT INTO reviews (user_id, product_id, order_id, rating, comment) 
        VALUES (
            IF(i % 2 = 0, 4, 5),
            FLOOR(1 + (RAND() * 99)),
            i,
            FLOOR(3 + (RAND() * 3)), -- Chỉ lấy đánh giá tốt từ 3 đến 5 sao
            CONCAT('Sản phẩm giao hàng nhanh. Chất lượng sản phẩm tuyệt vời đóng gói rất chắc chắn, rất đáng tiền, clone shopee backend chạy mượt mà thực sự! (#', i, ')')
        );
        SET i = i + 1;
    END WHILE;

    -- 12. Chèn 100 dòng dữ liệu cho NOTIFICATIONS
    SET i = 1;
    WHILE i <= 100 DO
        INSERT INTO notifications (user_id, title, content, is_read) 
        VALUES (
            FLOOR(1 + (RAND() * 5)),
            CONCAT('Cập nhật trạng thái đơn hàng #SP', 1000 + i),
            CONCAT('Đơn hàng mã số SP', 1000 + i, ' của bạn đã thay đổi trạng thái thành công. Vui lòng kiểm tra lại hành trình đơn hàng.'),
            IF(i % 3 = 0, 1, 0)
        );
        SET i = i + 1;
    END WHILE;

END $$

DELIMITER ;

-- Kích hoạt chạy Procedure để chèn toàn bộ data vào Database
CALL SeedShopeeData();

-- Xóa Procedure sau khi đã chèn xong dữ liệu để làm sạch môi trường
DROP PROCEDURE IF EXISTS SeedShopeeData;