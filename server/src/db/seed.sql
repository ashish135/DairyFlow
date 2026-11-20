INSERT INTO products (name, category, unit, price, stock_quantity, description)
SELECT 'Full Cream Milk', 'Milk', 'Litre', 68.00, 120.00, 'Rich daily fresh milk'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Full Cream Milk');
INSERT INTO products (name, category, unit, price, stock_quantity, description)
SELECT 'Toned Milk', 'Milk', 'Litre', 56.00, 90.00, 'Everyday toned milk'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Toned Milk');
INSERT INTO products (name, category, unit, price, stock_quantity, description)
SELECT 'Paneer', 'Cheese', 'Kg', 360.00, 25.00, 'Fresh cottage cheese'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Paneer');
INSERT INTO customers (name, phone, email, address)
SELECT 'Aarav Sharma', '9876501234', 'aarav@example.com', 'Civil Lines'
WHERE NOT EXISTS (SELECT 1 FROM customers WHERE email = 'aarav@example.com');
INSERT INTO customers (name, phone, email, address)
SELECT 'Meera Verma', '9876505678', 'meera@example.com', 'Model Town'
WHERE NOT EXISTS (SELECT 1 FROM customers WHERE email = 'meera@example.com');
