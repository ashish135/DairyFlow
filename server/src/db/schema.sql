CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(60) NOT NULL,
  unit VARCHAR(20) NOT NULL DEFAULT 'Litre',
  price DECIMAL(10,2) NOT NULL,
  stock_quantity DECIMAL(10,2) NOT NULL DEFAULT 0,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(30),
  email VARCHAR(160),
  address VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status ENUM('Pending','Confirmed','Delivered','Cancelled') NOT NULL DEFAULT 'Pending',
  notes VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  product_name VARCHAR(120) NOT NULL,
  quantity DECIMAL(10,2) NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  line_total DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_items_product FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS farmers (
 id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(120) NOT NULL,
 phone VARCHAR(30), village VARCHAR(120), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS milk_collections (
 id INT AUTO_INCREMENT PRIMARY KEY, farmer_id INT NOT NULL,
 collection_date DATE NOT NULL, shift ENUM('Morning','Evening') NOT NULL,
 litres DECIMAL(10,2) NOT NULL, fat_percent DECIMAL(5,2) NOT NULL,
 rate_per_litre DECIMAL(10,2) NOT NULL, total_amount DECIMAL(12,2) NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (farmer_id) REFERENCES farmers(id),
 CONSTRAINT chk_collection_litres CHECK (litres > 0)
);

CREATE TABLE IF NOT EXISTS quality_checks (
 id INT AUTO_INCREMENT PRIMARY KEY, collection_id INT NOT NULL UNIQUE,
 snf_percent DECIMAL(5,2) NOT NULL, status ENUM('Accepted','Rejected') NOT NULL,
 reason VARCHAR(255), checked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (collection_id) REFERENCES milk_collections(id)
);

CREATE TABLE IF NOT EXISTS milk_batches (
 id INT AUTO_INCREMENT PRIMARY KEY, batch_code VARCHAR(40) NOT NULL UNIQUE,
 collection_id INT NOT NULL UNIQUE, available_litres DECIMAL(10,2) NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(collection_id) REFERENCES milk_collections(id)
);

CREATE TABLE IF NOT EXISTS processing_runs (
 id INT AUTO_INCREMENT PRIMARY KEY, batch_id INT NOT NULL,
 input_litres DECIMAL(10,2) NOT NULL, output_litres DECIMAL(10,2) NOT NULL,
 loss_litres DECIMAL(10,2) NOT NULL, processed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(batch_id) REFERENCES milk_batches(id)
);

CREATE TABLE IF NOT EXISTS deliveries (
 id INT AUTO_INCREMENT PRIMARY KEY, order_id INT NOT NULL UNIQUE,
 driver_name VARCHAR(120) NOT NULL, status ENUM('Pending','Dispatched','Delivered','Failed') NOT NULL DEFAULT 'Pending',
 notes VARCHAR(255), updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 FOREIGN KEY(order_id) REFERENCES orders(id)
);

CREATE TABLE IF NOT EXISTS farmer_payments (
 id INT AUTO_INCREMENT PRIMARY KEY, farmer_id INT NOT NULL,
 amount DECIMAL(12,2) NOT NULL, payment_date DATE NOT NULL,
 reference VARCHAR(120), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(farmer_id) REFERENCES farmers(id),
 CONSTRAINT chk_payment_amount CHECK (amount > 0)
);
