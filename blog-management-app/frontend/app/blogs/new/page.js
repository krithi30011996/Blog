'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import BlogForm from '../../../components/BlogForm';
import { useToast } from '../../../components/ToastContext';
import { createBlog, extractErrorMessage } from '../../../services/blogService';

export default function NewBlogPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleCreate(formData, setErrors) {
    setIsSubmitting(true);
    try {
      await createBlog(formData);
      showToast('Blog post published successfully.', 'success');
      router.push('/');
    } catch (err) {
      const serverErrors = err?.response?.data?.errors;
      if (serverErrors && typeof serverErrors === 'object') {
        setErrors(serverErrors);
      }
      showToast(
        extractErrorMessage(err, 'Failed to create blog post.'),
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Home</span>
      </Link>

      <div className="mt-6 mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
          New Story
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
          Add New Blog Post
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Write in Markdown, choose a category and publish status, and upload a
          cover image.
        </p>
      </div>

      <BlogForm
        mode="create"
        onSubmit={handleCreate}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
