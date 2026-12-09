require('dotenv').config();
const { pool } = require('../config/db');
const { hashPassword } = require('../utils/auth');

const SAMPLE_BLOGS = [
  {
    title: 'Designing Calm Editorial Interfaces',
    description:
      '# Calm Interfaces Start With Restraint\n\nGreat editorial interfaces prioritize **readability**, generous whitespace, and clear visual hierarchy. By pairing warm neutral surfaces with high-contrast serif headlines, readers can focus on long-form writing without visual clutter.\n\n## Key Principles\n\n- Use consistent vertical rhythm and comfortable line lengths\n- Keep interactive actions clear and unobtrusive\n- Let photography and typography carry the page\n\n> "Simplicity is about subtracting the obvious and adding the meaningful."\n\nIn this article, we explore how intentional spacing, restrained color palettes, and responsive card grids create a timeless reading experience across desktop, tablet, and mobile screens.',
    image: '/uploads/sample-blog-1.png',
    category: 'Design',
    status: 'published',
    views: 42,
    publish_date: '2026-12-01',
  },
  {
    title: 'Building Resilient REST APIs with Express',
    description:
      '# Separation of Concerns in Express\n\nA dependable backend API starts with clear separation of concerns: **routes** define the contract, **controllers** orchestrate validation and business logic, and centralized **error middleware** ensures consistent JSON responses.\n\n## Why Parameterized Queries Matter\n\n```js\nconst [rows] = await pool.execute(\n  "SELECT * FROM blogs WHERE id = ?",\n  [id]\n);\n```\n\nWe also look at why strict input validation and proper HTTP status codes (`400`, `404`, `500`, `503`) make frontend integration predictable and easy to debug.',
    image: '/uploads/sample-blog-2.png',
    category: 'Engineering',
    status: 'published',
    views: 28,
    publish_date: '2026-12-03',
  },
  {
    title: 'Why Relational Schemas Still Matter',
    description:
      '# Structured Data With MySQL\n\nRelational databases like **MySQL** remain a cornerstone for structured content applications. With explicit column types, `NOT NULL` constraints, auto-incrementing primary keys, and automatic timestamps, your data stays consistent at the storage layer.\n\nUsing `mysql2` connection pools in Node.js gives your application fast, concurrent query execution while protecting against SQL injection.',
    image: '/uploads/sample-blog-3.png',
    category: 'Database',
    status: 'published',
    views: 19,
    publish_date: '2026-12-05',
  },
  {
    title: 'Handling Image Uploads Safely at Scale',
    description:
      '# Securing File Uploads\n\nAccepting user-uploaded images requires careful validation on both the client and the server. Restricting MIME types to `JPG`, `JPEG`, `PNG`, and `WEBP`, enforcing a **5 MB** file size limit, and generating unique filenames prevents collisions and abuse.\n\nJust as importantly, cleaning up replaced or deleted image files keeps your server storage tidy and free of orphaned assets.',
    image: '/uploads/sample-blog-4.png',
    category: 'Security',
    status: 'published',
    views: 35,
    publish_date: '2026-12-07',
  },
];

async function seed() {
  try {
    // Seed default admin user if not present
    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE email = ?',
      ['admin@editorial.local']
    );
    if (existingUsers.length === 0) {
      const passwordHash = hashPassword('admin1234');
      await pool.execute(
        'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
        ['Editorial Admin', 'admin@editorial.local', passwordHash]
      );
      console.log('Created default admin user: admin@editorial.local / admin1234');
    }

    const [[{ count }]] = await pool.execute('SELECT COUNT(*) AS count FROM blogs');
    if (count > 0) {
      console.log(`Database already has ${count} blog post(s). Skipping blog seed.`);
      process.exit(0);
    }

    for (const blog of SAMPLE_BLOGS) {
      await pool.execute(
        'INSERT INTO blogs (title, description, image, category, status, views, publish_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [
          blog.title,
          blog.description,
          blog.image,
          blog.category,
          blog.status,
          blog.views,
          blog.publish_date,
        ]
      );
    }

    console.log(`Inserted ${SAMPLE_BLOGS.length} sample blog posts into MySQL.`);
    process.exit(0);
  } catch (err) {
    console.error('Failed to seed database:', err.message);
    process.exit(1);
  }
}

seed();
