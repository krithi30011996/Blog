-- ============================================================
-- Additional Sample Blog Posts (Run in MySQL Workbench)
-- ============================================================

USE blog_management;

INSERT INTO blogs (title, description, image, category, status, views, publish_date)
VALUES
  (
    'Mastering Next.js App Router Layouts',
    '# Composable Layouts in Next.js\n\nThe **App Router** introduces nested layouts that preserve state across navigations and keep shared navigation bars, toast providers, and footers clean.\n\n## Best Practices\n\n- Keep root `layout.js` focused on global providers and typography\n- Colocate route-specific components inside `components/`\n- Use dynamic routes like `blogs/[id]` for clean, shareable URLs\n\nWith Turbopack enabled in development, iterating on multi-page applications feels instantaneous.',
    '/uploads/sample-blog-5.png',
    'Engineering',
    'published',
    54,
    '2026-12-08'
  ),
  (
    'The Craft of Long-Form Digital Writing',
    '# Writing for the Modern Screen\n\nGood technical and editorial writing respects the reader''s time. Start with a clear thesis, break complex ideas into scannable sections, and use **code blocks** or **blockquotes** purposefully.\n\n> "Clarity is the highest form of respect for your reader."\n\nWhen Markdown formatting is paired with generous line height and warm neutral backgrounds, reading on the web feels as calm as print.',
    '/uploads/sample-blog-6.png',
    'Design',
    'published',
    31,
    '2026-12-08'
  ),
  (
    'Indexing Strategies for Faster MySQL Queries',
    '# Keeping Queries Fast as Data Grows\n\nEven a well-structured schema can slow down without the right indexes. Adding indexes on columns used in `WHERE`, `ORDER BY`, and `JOIN` clauses keeps response times under a few milliseconds.\n\n## What to Index First\n\n1. Primary keys (`id`) are indexed automatically\n2. Columns used for filtering (`category`, `status`)\n3. Date columns used for sorting (`publish_date`)\n\nAlways verify query plans with `EXPLAIN` before adding redundant indexes.',
    '/uploads/sample-blog-7.png',
    'Database',
    'published',
    63,
    '2026-12-09'
  ),
  (
    'Designing Accessible Forms and Modals',
    '# Forms People Actually Enjoy Using\n\nAccessible forms benefit everyone: clear labels, inline validation messages, keyboard-friendly focus rings, and confirmation dialogs for destructive actions prevent accidental data loss.\n\n- Always associate `<label>` elements with `htmlFor`\n- Show live image previews before form submission\n- Use `role="dialog"` and `aria-modal="true"` on confirmation modals',
    '/uploads/sample-blog-8.png',
    'Tutorial',
    'published',
    24,
    '2026-12-09'
  ),
  (
    'Why Small Focused Teams Ship Better Software',
    '# Less Coordination, More Craft\n\nSmall teams with clear ownership move faster and build more cohesive products. Instead of endless handoffs between silos, a tight-knit group can own the database schema, REST API, and frontend experience end to end.\n\n> "Simplicity in architecture mirrors simplicity in communication."\n\nKeeping the stack straightforward—Next.js, Express, and MySQL—lets teams spend their energy on user experience rather than infrastructure complexity.',
    '/uploads/sample-blog-9.png',
    'Opinion',
    'published',
    47,
    '2026-12-09'
  );
