-- ============================================================
-- Blog Management Application - MySQL Database Schema
-- ============================================================
-- Import instructions:
--   mysql -u root -p < database/schema.sql
-- Or inside MySQL shell:
--   SOURCE /path/to/database/schema.sql;
-- ============================================================

CREATE DATABASE IF NOT EXISTS blog_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE blog_management;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS blogs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  image VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL DEFAULT 'General',
  status ENUM('draft', 'published') NOT NULL DEFAULT 'published',
  views INT NOT NULL DEFAULT 0,
  publish_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
