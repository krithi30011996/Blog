-- ============================================================
-- Migration Script for Existing `blog_management` Databases
-- ============================================================
-- Run this in MySQL Workbench if you already created `blogs`
-- earlier, so existing rows are preserved.
-- ============================================================

USE blog_management;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE blogs
  ADD COLUMN category VARCHAR(100) NOT NULL DEFAULT 'General' AFTER image,
  ADD COLUMN status ENUM('draft', 'published') NOT NULL DEFAULT 'published' AFTER category,
  ADD COLUMN views INT NOT NULL DEFAULT 0 AFTER status;
