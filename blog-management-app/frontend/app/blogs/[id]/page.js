'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Clock,
  Eye,
  ImageOff,
  Loader2,
  Pencil,
  Share2,
  Trash2,
} from 'lucide-react';
import BlogCard from '../../../components/BlogCard';
import ConfirmModal from '../../../components/ConfirmModal';
import MarkdownRenderer from '../../../components/MarkdownRenderer';
import { useToast } from '../../../components/ToastContext';
import {
  calculateReadingTime,
  deleteBlog,
  extractErrorMessage,
  getAllBlogs,
  getBlogById,
  getImageUrl,
} from '../../../services/blogService';

function formatFullDate(dateStr) {
  if (!dateStr) return 'Unknown date';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function BlogDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();

  const rawId = params?.id;
  const isValidIdFormat = /^\d+$/.test(String(rawId)) && Number(rawId) > 0;

  const [blog, setBlog] = useState(null);
  const [relatedBlogs, setRelatedBlogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageError, setImageError] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [blogToDelete, setBlogToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!isValidIdFormat) {
      setError('Invalid blog ID.');
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function loadBlog() {
      setIsLoading(true);
      setError(null);
      try {
        const response = await getBlogById(rawId);
        if (!cancelled) {
          setBlog(response.data);
          // Fetch up to 4 recent stories to show up to 3 related articles
          getAllBlogs({ limit: 4, sort: 'newest' })
            .then((relRes) => {
              if (!cancelled && Array.isArray(relRes.data)) {
                setRelatedBlogs(
                  relRes.data
                    .filter((item) => String(item.id) !== String(rawId))
                    .slice(0, 3)
                );
              }
            })
            .catch(() => {});
        }
      } catch (err) {
        if (!cancelled) {
          setError(extractErrorMessage(err, 'Blog post not found.'));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadBlog();
    return () => {
      cancelled = true;
    };
  }, [rawId, isValidIdFormat]);

  async function handleShare() {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        showToast('Article link copied to clipboard.', 'success');
      }
    } catch {
      showToast('Could not copy link.', 'error');
    }
  }

  async function handleConfirmDelete() {
    const target = blogToDelete || blog;
    if (!target) return;
    setIsDeleting(true);
    try {
      await deleteBlog(target.id);
      showToast('Blog post deleted successfully.', 'success');
      if (String(target.id) === String(blog?.id)) {
        router.push('/');
      } else {
        setRelatedBlogs((prev) => prev.filter((item) => item.id !== target.id));
        setBlogToDelete(null);
        setShowDeleteModal(false);
        setIsDeleting(false);
      }
    } catch (err) {
      showToast(
        extractErrorMessage(err, 'Failed to delete blog post.'),
        'error'
      );
      setIsDeleting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white py-24">
          <Loader2 className="h-8 w-8 animate-spin text-stone-700" />
          <p className="mt-4 text-sm font-medium text-stone-600">
            Loading article...
          </p>
        </div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white px-6 py-20 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-semibold text-stone-900">
            {error === 'Invalid blog ID.'
              ? 'Invalid Blog ID'
              : 'Blog Post Not Found'}
          </h1>
          <p className="mt-2 max-w-md text-sm text-stone-600">
            {error || 'The requested blog post could not be found.'}
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-2.5 text-sm font-medium text-stone-50 transition-colors hover:bg-stone-800"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    );
  }

  const imageUrl = getImageUrl(blog.image);
  const readingMinutes = calculateReadingTime(blog.description);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <article className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-stone-700 shadow-sm transition-colors hover:bg-stone-50"
            >
              <Share2 className="h-4 w-4" />
              <span className="hidden sm:inline">Share</span>
            </button>
            <Link
              href={`/blogs/${blog.id}/edit`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 shadow-sm transition-colors hover:bg-stone-50"
            >
              <Pencil className="h-4 w-4" />
              <span>Edit</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                setBlogToDelete(blog);
                setShowDeleteModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 shadow-sm transition-colors hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
              <span>Delete</span>
            </button>
          </div>
        </div>

        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-stone-200/80 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-stone-800">
              {blog.category || 'General'}
            </span>
            {blog.status === 'draft' && (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-800">
                Draft
              </span>
            )}
          </div>

          <h1 className="mt-4 font-serif text-3xl font-semibold leading-tight tracking-tight text-stone-900 sm:text-4xl lg:text-5xl">
            {blog.title}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-stone-500">
            <span className="inline-flex items-center gap-1.5 uppercase tracking-wider">
              <Calendar className="h-4 w-4 text-stone-400" />
              <time dateTime={blog.publish_date}>
                {formatFullDate(blog.publish_date)}
              </time>
            </span>
            <span className="text-stone-300">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-stone-400" />
              {readingMinutes} min read
            </span>
            <span className="text-stone-300">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Eye className="h-4 w-4 text-stone-400" />
              {blog.views ?? 0} views
            </span>
          </div>
        </header>

        <div className="mt-8 overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 shadow-sm">
          {imageUrl && !imageError ? (
            <img
              src={imageUrl}
              alt={blog.title}
              onError={() => setImageError(true)}
              className="max-h-[520px] w-full object-cover"
            />
          ) : (
            <div className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-2 text-stone-400">
              <ImageOff className="h-10 w-10 stroke-[1.5]" />
              <span className="text-sm font-medium">Image unavailable</span>
            </div>
          )}
        </div>

        <div className="mt-10 rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm sm:p-10">
          <MarkdownRenderer content={blog.description} />
        </div>
      </article>

      {/* Related / More Stories */}
      {relatedBlogs.length > 0 && (
        <section className="mt-16 border-t border-stone-200 pt-10">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-stone-900">
              More Stories to Read
            </h2>
            <Link
              href="/"
              className="text-sm font-medium text-stone-600 hover:text-stone-900"
            >
              View all →
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {relatedBlogs.map((item) => (
              <BlogCard
                key={item.id}
                blog={item}
                onDeleteClick={(selected) => {
                  setBlogToDelete(selected);
                  setShowDeleteModal(true);
                }}
              />
            ))}
          </div>
        </section>
      )}

      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete Blog Post"
        message={`Are you sure you want to delete "${(blogToDelete || blog).title}"? This action cannot be undone.`}
        confirmLabel="Delete Blog"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) {
            setShowDeleteModal(false);
            setBlogToDelete(null);
          }
        }}
      />
    </div>
  );
}
