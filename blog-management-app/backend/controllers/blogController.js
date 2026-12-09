const { pool } = require('../config/db');
const { deleteUploadedFile } = require('../middleware/upload');

const MIN_TITLE_LENGTH = 3;
const MAX_TITLE_LENGTH = 255;
const MIN_DESCRIPTION_LENGTH = 10;
const ALLOWED_STATUSES = new Set(['draft', 'published']);

const SORT_OPTIONS = {
  newest: 'publish_date DESC, created_at DESC',
  oldest: 'publish_date ASC, created_at ASC',
  title_asc: 'title ASC, publish_date DESC',
  popular: 'views DESC, publish_date DESC',
};

/**
 * Validates that a route :id parameter is a positive integer.
 */
function parseBlogId(rawId) {
  if (!/^\d+$/.test(String(rawId))) {
    return null;
  }
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

/**
 * Validates YYYY-MM-DD date string against real calendar dates.
 */
function isValidDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * Validates blog payload fields and returns an errors map if invalid.
 */
function validateBlogFields(body, { requireImage, hasFile }) {
  const errors = {};
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description =
    typeof body.description === 'string' ? body.description.trim() : '';
  const publishDate =
    typeof body.publish_date === 'string' ? body.publish_date.trim() : '';
  const category =
    typeof body.category === 'string' && body.category.trim()
      ? body.category.trim()
      : 'General';
  const status =
    typeof body.status === 'string' && body.status.trim()
      ? body.status.trim().toLowerCase()
      : 'published';

  if (!title) {
    errors.title = 'Title is required.';
  } else if (title.length < MIN_TITLE_LENGTH) {
    errors.title = `Title must be at least ${MIN_TITLE_LENGTH} characters.`;
  } else if (title.length > MAX_TITLE_LENGTH) {
    errors.title = `Title must not exceed ${MAX_TITLE_LENGTH} characters.`;
  }

  if (!description) {
    errors.description = 'Description is required.';
  } else if (description.length < MIN_DESCRIPTION_LENGTH) {
    errors.description = `Description must be at least ${MIN_DESCRIPTION_LENGTH} characters.`;
  }

  if (!publishDate) {
    errors.publish_date = 'Publish date is required.';
  } else if (!isValidDateString(publishDate)) {
    errors.publish_date = 'Please provide a valid publish date (YYYY-MM-DD).';
  }

  if (category.length > 100) {
    errors.category = 'Category must not exceed 100 characters.';
  }

  if (!ALLOWED_STATUSES.has(status)) {
    errors.status = 'Status must be either "draft" or "published".';
  }

  if (requireImage && !hasFile) {
    errors.image = 'Blog image is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      title,
      description,
      publish_date: publishDate,
      category,
      status,
    },
  };
}

const BLOG_SELECT_COLUMNS =
  "id, title, description, image, category, status, views, DATE_FORMAT(publish_date, '%Y-%m-%d') AS publish_date, created_at, updated_at";

/**
 * GET /api/blogs
 * Retrieve blog posts with optional search, category, status, sort, and pagination.
 */
async function getAllBlogs(req, res, next) {
  try {
    const isAuthenticated = Boolean(req.user);
    const search =
      typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const category =
      typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const requestedStatus =
      typeof req.query.status === 'string'
        ? req.query.status.trim().toLowerCase()
        : 'published';
    const sortKey =
      typeof req.query.sort === 'string' && SORT_OPTIONS[req.query.sort]
        ? req.query.sort
        : 'newest';

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 6));
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];

    // Guests can only see published posts; authenticated users can filter all/draft/published
    if (!isAuthenticated) {
      conditions.push("status = 'published'");
    } else if (requestedStatus === 'published' || requestedStatus === 'draft') {
      conditions.push('status = ?');
      params.push(requestedStatus);
    }

    if (search) {
      conditions.push('(title LIKE ? OR description LIKE ?)');
      const likeTerm = `%${search}%`;
      params.push(likeTerm, likeTerm);
    }

    if (category && category.toLowerCase() !== 'all') {
      conditions.push('category = ?');
      params.push(category);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const orderBy = SORT_OPTIONS[sortKey];

    const [[countRow]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM blogs ${whereClause}`,
      params
    );
    const total = countRow.total;
    const totalPages = Math.max(1, Math.ceil(total / limit));

    // LIMIT and OFFSET are validated positive integers
    const [rows] = await pool.query(
      `SELECT ${BLOG_SELECT_COLUMNS} FROM blogs ${whereClause} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const [catRows] = await pool.execute(
      isAuthenticated
        ? 'SELECT DISTINCT category FROM blogs ORDER BY category ASC'
        : "SELECT DISTINCT category FROM blogs WHERE status = 'published' ORDER BY category ASC"
    );

    return res.status(200).json({
      success: true,
      data: rows,
      categories: catRows.map((c) => c.category),
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/blogs/:id
 * Retrieve a single blog post by ID and increment views (unless ?preview=1).
 */
async function getBlogById(req, res, next) {
  try {
    const id = parseBlogId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blog ID.',
      });
    }

    const [rows] = await pool.execute(
      `SELECT ${BLOG_SELECT_COLUMNS} FROM blogs WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found.',
      });
    }

    const blog = rows[0];

    // Hide draft posts from unauthenticated visitors
    if (blog.status === 'draft' && !req.user) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found.',
      });
    }

    // Increment view count for published articles unless preview=1 (e.g. edit page)
    if (req.query.preview !== '1' && blog.status === 'published') {
      await pool.execute('UPDATE blogs SET views = views + 1 WHERE id = ?', [
        id,
      ]);
      blog.views = (blog.views || 0) + 1;
    }

    return res.status(200).json({
      success: true,
      data: blog,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/blogs
 * Create a new blog post with an uploaded image.
 */
async function createBlog(req, res, next) {
  const uploadedPath = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const validation = validateBlogFields(req.body, {
      requireImage: true,
      hasFile: Boolean(req.file),
    });

    if (!validation.isValid) {
      if (uploadedPath) {
        await deleteUploadedFile(uploadedPath);
      }
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors: validation.errors,
      });
    }

    const { title, description, publish_date, category, status } =
      validation.data;

    const [result] = await pool.execute(
      'INSERT INTO blogs (title, description, image, category, status, publish_date) VALUES (?, ?, ?, ?, ?, ?)',
      [title, description, uploadedPath, category, status, publish_date]
    );

    const [createdRows] = await pool.execute(
      `SELECT ${BLOG_SELECT_COLUMNS} FROM blogs WHERE id = ?`,
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: 'Blog post created successfully.',
      data: createdRows[0],
    });
  } catch (err) {
    if (uploadedPath) {
      await deleteUploadedFile(uploadedPath);
    }
    return next(err);
  }
}

/**
 * PUT /api/blogs/:id
 * Update an existing blog post, optionally replacing its image.
 */
async function updateBlog(req, res, next) {
  const newUploadedPath = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const id = parseBlogId(req.params.id);
    if (!id) {
      if (newUploadedPath) {
        await deleteUploadedFile(newUploadedPath);
      }
      return res.status(400).json({
        success: false,
        message: 'Invalid blog ID.',
      });
    }

    const [existingRows] = await pool.execute(
      `SELECT ${BLOG_SELECT_COLUMNS} FROM blogs WHERE id = ?`,
      [id]
    );

    if (existingRows.length === 0) {
      if (newUploadedPath) {
        await deleteUploadedFile(newUploadedPath);
      }
      return res.status(404).json({
        success: false,
        message: 'Blog post not found.',
      });
    }

    const existingBlog = existingRows[0];

    const validation = validateBlogFields(req.body, {
      requireImage: false,
      hasFile: Boolean(req.file),
    });

    if (!validation.isValid) {
      if (newUploadedPath) {
        await deleteUploadedFile(newUploadedPath);
      }
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors: validation.errors,
      });
    }

    const { title, description, publish_date, category, status } =
      validation.data;
    const finalImagePath = newUploadedPath || existingBlog.image;

    await pool.execute(
      'UPDATE blogs SET title = ?, description = ?, image = ?, category = ?, status = ?, publish_date = ? WHERE id = ?',
      [title, description, finalImagePath, category, status, publish_date, id]
    );

    if (
      newUploadedPath &&
      existingBlog.image &&
      existingBlog.image !== newUploadedPath
    ) {
      await deleteUploadedFile(existingBlog.image);
    }

    const [updatedRows] = await pool.execute(
      `SELECT ${BLOG_SELECT_COLUMNS} FROM blogs WHERE id = ?`,
      [id]
    );

    return res.status(200).json({
      success: true,
      message: 'Blog post updated successfully.',
      data: updatedRows[0],
    });
  } catch (err) {
    if (newUploadedPath) {
      await deleteUploadedFile(newUploadedPath);
    }
    return next(err);
  }
}

/**
 * DELETE /api/blogs/:id
 * Delete a blog post and its associated uploaded image.
 */
async function deleteBlog(req, res, next) {
  try {
    const id = parseBlogId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blog ID.',
      });
    }

    const [existingRows] = await pool.execute(
      'SELECT id, image FROM blogs WHERE id = ?',
      [id]
    );

    if (existingRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found.',
      });
    }

    const existingBlog = existingRows[0];

    await pool.execute('DELETE FROM blogs WHERE id = ?', [id]);
    await deleteUploadedFile(existingBlog.image);

    return res.status(200).json({
      success: true,
      message: 'Blog post deleted successfully.',
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getAllBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
};
