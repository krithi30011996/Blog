'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import BlogCard from '../components/BlogCard';
import ConfirmModal from '../components/ConfirmModal';
import { useAuth } from '../components/AuthContext';
import { useToast } from '../components/ToastContext';
import {
  deleteBlog,
  extractErrorMessage,
  getAllBlogs,
} from '../services/blogService';

const PAGE_SIZE = 6;

export default function HomePage() {
  const { showToast } = useToast();
  const { isAuthenticated } = useAuth();

  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });

  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [blogToDelete, setBlogToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchBlogs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = {
        page,
        limit: PAGE_SIZE,
        sort: sortBy,
      };
      if (searchQuery) params.search = searchQuery;
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (isAuthenticated && selectedStatus !== 'all') {
        params.status = selectedStatus;
      } else if (isAuthenticated && selectedStatus === 'all') {
        params.status = 'all';
      }

      const response = await getAllBlogs(params);
      setBlogs(response.data || []);
      setCategories(response.categories || []);
      if (response.pagination) {
        setPagination(response.pagination);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load blog posts.'));
    } finally {
      setIsLoading(false);
    }
  }, [
    isAuthenticated,
    page,
    searchQuery,
    selectedCategory,
    selectedStatus,
    sortBy,
  ]);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  async function handleConfirmDelete() {
    if (!blogToDelete) return;
    setIsDeleting(true);
    try {
      await deleteBlog(blogToDelete.id);
      showToast('Blog post deleted successfully.', 'success');
      setBlogToDelete(null);
      await fetchBlogs();
    } catch (err) {
      showToast(
        extractErrorMessage(err, 'Failed to delete blog post.'),
        'error'
      );
    } finally {
      setIsDeleting(false);
    }
  }

  function handleResetFilters() {
    setSearchInput('');
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedStatus('all');
    setSortBy('newest');
    setPage(1);
  }

  const hasActiveFilters =
    Boolean(searchQuery) ||
    selectedCategory !== 'All' ||
    (isAuthenticated && selectedStatus !== 'all');

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Editorial Header */}
      <section className="flex flex-col gap-5 border-b border-stone-200/80 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
            Curated Stories
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
            Published Articles
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-stone-600 sm:text-base">
            Explore, publish, and manage editorial stories backed by MySQL.
          </p>
        </div>

        <Link
          href="/blogs/new"
          className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-stone-50 shadow-sm transition-all hover:bg-stone-800 sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Blog</span>
        </Link>
      </section>

      {/* Search, Filter & Sort Controls */}
      <section className="mt-7 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search articles by title or content..."
              className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-9 text-sm text-stone-900 placeholder:text-stone-400 shadow-sm focus:border-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-200"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setSearchQuery('');
                  setPage(1);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Sort & Status Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {isAuthenticated && (
              <select
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by status"
                className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-700 shadow-sm focus:border-stone-400 focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="published">Published Only</option>
                <option value="draft">Drafts Only</option>
              </select>
            )}

            <div className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2 shadow-sm">
              <SlidersHorizontal className="h-4 w-4 text-stone-400" />
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                aria-label="Sort articles"
                className="bg-transparent text-sm text-stone-700 focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="popular">Most Viewed</option>
                <option value="title_asc">Title (A–Z)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {['All', ...categories].map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setPage(1);
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? 'bg-stone-900 text-stone-50 shadow-sm'
                      : 'border border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:text-stone-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Content Area */}
      <section className="mt-8">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-stone-200/70 bg-white/70 py-20 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-stone-700" />
            <p className="mt-4 text-sm font-medium text-stone-600">
              Loading blog posts...
            </p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/60 px-6 py-16 text-center">
            <AlertCircle className="h-10 w-10 text-red-500" />
            <h2 className="mt-4 font-serif text-xl font-semibold text-stone-900">
              Unable to load blog posts
            </h2>
            <p className="mt-2 max-w-md text-sm text-stone-600">{error}</p>
            <button
              type="button"
              onClick={fetchBlogs}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-stone-800"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Try Again</span>
            </button>
          </div>
        ) : blogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white/80 px-6 py-20 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-stone-100 text-stone-600">
              <BookOpen className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-serif text-2xl font-semibold text-stone-900">
              {hasActiveFilters
                ? 'No matching articles'
                : 'No blog posts yet'}
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-stone-600">
              {hasActiveFilters
                ? 'Try adjusting your search query or category filter.'
                : 'Your editorial collection is empty. Create your first blog post to share stories with your readers.'}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-800 transition-colors hover:bg-stone-100"
              >
                Clear Filters
              </button>
            ) : (
              <Link
                href="/blogs/new"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-2.5 text-sm font-medium text-stone-50 shadow-sm transition-all hover:bg-stone-800"
              >
                <Plus className="h-4 w-4" />
                <span>Create First Blog</span>
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {blogs.map((blog) => (
                <BlogCard
                  key={blog.id}
                  blog={blog}
                  onDeleteClick={(selected) => setBlogToDelete(selected)}
                />
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-between border-t border-stone-200 pt-6">
                <p className="text-xs text-stone-500">
                  Page <span className="font-semibold text-stone-800">{pagination.page}</span> of{' '}
                  <span className="font-semibold text-stone-800">{pagination.totalPages}</span>{' '}
                  ({pagination.total} total)
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(pagination.totalPages, p + 1))
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <ConfirmModal
        isOpen={Boolean(blogToDelete)}
        title="Delete Blog Post"
        message={
          blogToDelete
            ? `Are you sure you want to delete "${blogToDelete.title}"? This will permanently remove the article and its uploaded image.`
            : ''
        }
        confirmLabel="Delete Blog"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !isDeleting && setBlogToDelete(null)}
      />
    </div>
  );
}
