-- ============================================================
-- Sample Blog Posts Seed Data
-- ============================================================
-- Run this in MySQL Workbench or via CLI:
--   mysql -u root -p < database/seed.sql
-- ============================================================

USE blog_management;

INSERT INTO blogs (title, description, image, category, status, views, publish_date)
VALUES
  (
    'Designing Calm Editorial Interfaces',
    '# Calm Interfaces Start With Restraint\n\nGreat editorial interfaces prioritize **readability**, generous whitespace, and clear visual hierarchy. By pairing warm neutral surfaces with high-contrast serif headlines, readers can focus on long-form writing without visual clutter.\n\n## Key Principles\n\n- Use consistent vertical rhythm and comfortable line lengths\n- Keep interactive actions clear and unobtrusive\n- Let photography and typography carry the page\n\n> "Simplicity is about subtracting the obvious and adding the meaningful."\n\nIn this article, we explore how intentional spacing, restrained color palettes, and responsive card grids create a timeless reading experience across desktop, tablet, and mobile screens.',
    '/uploads/sample-blog-1.png',
    'Design',
    'published',
    42,
    '2026-12-01'
  ),
  (
    'Building Resilient REST APIs with Express',
    '# Separation of Concerns in Express\n\nA dependable backend API starts with clear separation of concerns: **routes** define the contract, **controllers** orchestrate validation and business logic, and centralized **error middleware** ensures consistent JSON responses.\n\n## Why Parameterized Queries Matter\n\n```js\nconst [rows] = await pool.execute(\n  "SELECT * FROM blogs WHERE id = ?",\n  [id]\n);\n```\n\nWe also look at why strict input validation and proper HTTP status codes (`400`, `404`, `500`, `503`) make frontend integration predictable and easy to debug.',
    '/uploads/sample-blog-2.png',
    'Engineering',
    'published',
    28,
    '2026-12-03'
  ),
  (
    'Why Relational Schemas Still Matter',
    '# Structured Data With MySQL\n\nRelational databases like **MySQL** remain a cornerstone for structured content applications. With explicit column types, `NOT NULL` constraints, auto-incrementing primary keys, and automatic timestamps, your data stays consistent at the storage layer.\n\nUsing `mysql2` connection pools in Node.js gives your application fast, concurrent query execution while protecting against SQL injection.',
    '/uploads/sample-blog-3.png',
    'Database',
    'published',
    19,
    '2026-12-05'
  ),
  (
    'Handling Image Uploads Safely at Scale',
    '# Securing File Uploads\n\nAccepting user-uploaded images requires careful validation on both the client and the server. Restricting MIME types to `JPG`, `JPEG`, `PNG`, and `WEBP`, enforcing a **5 MB** file size limit, and generating unique filenames prevents collisions and abuse.\n\nJust as importantly, cleaning up replaced or deleted image files keeps your server storage tidy and free of orphaned assets.',
    '/uploads/sample-blog-4.png',
    'Security',
    'published',
    35,
    '2026-12-07'
  );
