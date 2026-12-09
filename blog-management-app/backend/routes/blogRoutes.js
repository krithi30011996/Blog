const express = require('express');
const { upload } = require('../middleware/upload');
const { optionalAuth } = require('../middleware/authMiddleware');
const {
  getAllBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
} = require('../controllers/blogController');

const router = express.Router();

router.get('/', optionalAuth, getAllBlogs);
router.get('/:id', optionalAuth, getBlogById);
router.post('/', optionalAuth, upload.single('image'), createBlog);
router.put('/:id', optionalAuth, upload.single('image'), updateBlog);
router.delete('/:id', optionalAuth, deleteBlog);

module.exports = router;
