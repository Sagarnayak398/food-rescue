USE foodrescue_db;

INSERT INTO food_categories (category_name, description) VALUES
('Prepared Meals', 'Freshly prepared meals suitable for timely collection.'),
('Bakery', 'Bread, buns and bakery products.'),
('Fresh Produce', 'Fruits and vegetables.'),
('Packaged Food', 'Sealed packaged food within its stated date.'),
('Dairy', 'Dairy products requiring suitable temperature control.'),
('Other', 'Other eligible food donations.')
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- The following are intentionally illustrative category records only.
-- Do not insert fake users or real-world donation offers as if they were verified.
