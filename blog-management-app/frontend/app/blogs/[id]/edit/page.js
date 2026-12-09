'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import BlogForm from '../../../../components/BlogForm';
import { useToast } from '../../../../components/ToastContext';
import {
  extractErrorMessage,
  getBlogById,
  updateBlog,
} from '../../../../services/blogService';

export default function EditBlogPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();

  const rawId = params?.id;
  const isValidIdFormat = /^\d+$/.test(String(rawId)) && Number(rawId) > 0;

  const [blog, setBlog] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isValidIdFormat) {
      setLoadError('Invalid blog ID.');
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function fetchBlog() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const response = await getBlogById(rawId, { preview: true });
        if (!cancelled) {
          setBlog(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(extractErrorMessage(err, 'Blog post not found.'));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchBlog();
    return () => {
      cancelled = true;
    };
  }, [rawId, isValidIdFormat]);

  async function handleUpdate(formData, setErrors) {
    setIsSubmitting(true);
    try {
      await updateBlog(rawId, formData);
      showToast('Blog post updated successfully.', 'success');
      router.push(`/blogs/${rawId}`);
    } catch (err) {
      const serverErrors = err?.response?.data?.errors;
      if (serverErrors && typeof serverErrors === 'object') {
        setErrors(serverErrors);
      }
      showToast(
        extractErrorMessage(err, 'Failed to update blog post.'),
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white py-24">
          <Loader2 className="h-8 w-8 animate-spin text-stone-700" />
          <p className="mt-4 text-sm font-medium text-stone-600">
            Loading blog post...
          </p>
        </div>
      </div>
    );
  }

  if (loadError || !blog) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white px-6 py-20 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-semibold text-stone-900">
            Unable to Load Blog Post
          </h1>
          <p className="mt-2 max-w-md text-sm text-stone-600">
            {loadError || 'The requested blog post could not be found.'}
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

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href={`/blogs/${blog.id}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Article</span>
      </Link>

      <div className="mt-6 mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
          Edit Story
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
          Edit Blog Post
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Update the article details, category, status, or cover image below.
        </p>
      </div>

      <BlogForm
        mode="edit"
        initialData={blog}
        onSubmit={handleUpdate}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
