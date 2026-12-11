CREATE DATABASE IF NOT EXISTS foodrescue_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE foodrescue_db;

-- Users: one account table with role-based access.
CREATE TABLE IF NOT EXISTS users (
  user_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(25) NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('DONOR','NGO','ADMIN') NOT NULL,
  account_status ENUM('PENDING','ACTIVE','SUSPENDED','REJECTED') NOT NULL DEFAULT 'PENDING',
  email_verified_at DATETIME NULL,
  last_login_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role_status (role, account_status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_profiles (
  profile_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  organisation_name VARCHAR(160) NULL,
  profile_image_path VARCHAR(500) NULL,
  address_line VARCHAR(255) NULL,
  city VARCHAR(100) NULL,
  state VARCHAR(100) NULL,
  postal_code VARCHAR(20) NULL,
  country VARCHAR(100) NOT NULL DEFAULT 'India',
  latitude DECIMAL(10,7) NULL,
  longitude DECIMAL(10,7) NULL,
  description TEXT NULL,
  website_url VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (profile_id),
  UNIQUE KEY uq_profile_user (user_id),
  CONSTRAINT fk_profiles_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  CONSTRAINT chk_profile_lat CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
  CONSTRAINT chk_profile_lng CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ngo_verifications (
  verification_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  ngo_user_id BIGINT UNSIGNED NOT NULL,
  registration_number VARCHAR(120) NULL,
  document_path VARCHAR(500) NULL,
  verification_status ENUM('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  reviewed_by BIGINT UNSIGNED NULL,
  review_notes TEXT NULL,
  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_at DATETIME NULL,
  PRIMARY KEY (verification_id),
  UNIQUE KEY uq_ngo_verification_user (ngo_user_id),
  KEY idx_ngo_verification_status (verification_status),
  CONSTRAINT fk_verification_ngo FOREIGN KEY (ngo_user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  CONSTRAINT fk_verification_admin FOREIGN KEY (reviewed_by) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS food_categories (
  category_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  category_name VARCHAR(80) NOT NULL,
  description VARCHAR(255) NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (category_id),
  UNIQUE KEY uq_category_name (category_name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS donations (
  donation_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  donor_user_id BIGINT UNSIGNED NOT NULL,
  category_id INT UNSIGNED NOT NULL,
  food_name VARCHAR(150) NOT NULL,
  description TEXT NULL,
  quantity DECIMAL(10,2) NOT NULL,
  quantity_unit ENUM('KG','PACKETS','MEALS','BOXES','LITRES','ITEMS') NOT NULL,
  prepared_at DATETIME NULL,
  safe_pickup_until DATETIME NOT NULL,
  storage_instructions VARCHAR(500) NULL,
  allergen_information VARCHAR(500) NULL,
  pickup_address VARCHAR(500) NOT NULL,
  pickup_city VARCHAR(100) NOT NULL,
  pickup_state VARCHAR(100) NULL,
  pickup_postal_code VARCHAR(20) NULL,
  latitude DECIMAL(10,7) NULL,
  longitude DECIMAL(10,7) NULL,
  image_path VARCHAR(500) NULL,
  special_instructions TEXT NULL,
  status ENUM('AVAILABLE','REQUESTED','APPROVED','READY_FOR_PICKUP','COLLECTED','COMPLETED','CANCELLED','EXPIRED') NOT NULL DEFAULT 'AVAILABLE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (donation_id),
  KEY idx_donations_status_deadline (status, safe_pickup_until),
  KEY idx_donations_city_category (pickup_city, category_id),
  KEY idx_donations_donor (donor_user_id, created_at),
  CONSTRAINT fk_donations_donor FOREIGN KEY (donor_user_id) REFERENCES users(user_id),
  CONSTRAINT fk_donations_category FOREIGN KEY (category_id) REFERENCES food_categories(category_id),
  CONSTRAINT chk_donation_quantity CHECK (quantity > 0),
  CONSTRAINT chk_donation_lat CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
  CONSTRAINT chk_donation_lng CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS donation_requests (
  request_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  donation_id BIGINT UNSIGNED NOT NULL,
  ngo_user_id BIGINT UNSIGNED NOT NULL,
  requested_quantity DECIMAL(10,2) NOT NULL,
  request_message TEXT NULL,
  request_status ENUM('PENDING','APPROVED','REJECTED','COLLECTED','COMPLETED','CANCELLED') NOT NULL DEFAULT 'PENDING',
  reviewed_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (request_id),
  UNIQUE KEY uq_donation_ngo_request (donation_id, ngo_user_id),
  KEY idx_requests_ngo_status (ngo_user_id, request_status),
  KEY idx_requests_donation_status (donation_id, request_status),
  CONSTRAINT fk_requests_donation FOREIGN KEY (donation_id) REFERENCES donations(donation_id),
  CONSTRAINT fk_requests_ngo FOREIGN KEY (ngo_user_id) REFERENCES users(user_id),
  CONSTRAINT chk_requested_quantity CHECK (requested_quantity > 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pickups (
  pickup_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  request_id BIGINT UNSIGNED NOT NULL,
  scheduled_at DATETIME NULL,
  collected_at DATETIME NULL,
  collected_by_name VARCHAR(120) NULL,
  handover_code_hash VARCHAR(255) NULL,
  pickup_notes TEXT NULL,
  pickup_status ENUM('SCHEDULED','READY','COLLECTED','FAILED','CANCELLED') NOT NULL DEFAULT 'SCHEDULED',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (pickup_id),
  UNIQUE KEY uq_pickup_request (request_id),
  CONSTRAINT fk_pickups_request FOREIGN KEY (request_id) REFERENCES donation_requests(request_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notifications (
  notification_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(160) NOT NULL,
  message VARCHAR(1000) NOT NULL,
  notification_type ENUM('REQUEST','APPROVAL','REJECTION','PICKUP','COMPLETION','SYSTEM') NOT NULL DEFAULT 'SYSTEM',
  related_entity_type VARCHAR(50) NULL,
  related_entity_id BIGINT UNSIGNED NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  read_at DATETIME NULL,
  PRIMARY KEY (notification_id),
  KEY idx_notifications_user_read (user_id, is_read, created_at),
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reviews (
  review_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  request_id BIGINT UNSIGNED NOT NULL,
  reviewer_user_id BIGINT UNSIGNED NOT NULL,
  reviewee_user_id BIGINT UNSIGNED NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  review_comment TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (review_id),
  UNIQUE KEY uq_review_request_reviewer (request_id, reviewer_user_id),
  KEY idx_reviews_reviewee (reviewee_user_id, created_at),
  CONSTRAINT fk_reviews_request FOREIGN KEY (request_id) REFERENCES donation_requests(request_id),
  CONSTRAINT fk_reviews_reviewer FOREIGN KEY (reviewer_user_id) REFERENCES users(user_id),
  CONSTRAINT fk_reviews_reviewee FOREIGN KEY (reviewee_user_id) REFERENCES users(user_id),
  CONSTRAINT chk_review_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS contact_messages (
  message_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  sender_name VARCHAR(120) NOT NULL,
  sender_email VARCHAR(190) NOT NULL,
  subject VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  message_status ENUM('NEW','IN_PROGRESS','RESOLVED') NOT NULL DEFAULT 'NEW',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (message_id),
  KEY idx_contact_status_created (message_status, created_at)
) ENGINE=InnoDB;
