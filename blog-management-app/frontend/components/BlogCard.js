'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Clock,
  Eye,
  ImageOff,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  calculateReadingTime,
  getImageUrl,
  stripMarkdown,
} from '../services/blogService';

function formatDisplayDate(dateStr) {
  if (!dateStr) return 'Unknown date';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function BlogCard({ blog, onDeleteClick }) {
  const [imageError, setImageError] = useState(false);
  const imageUrl = getImageUrl(blog.image);
  const readingMinutes = calculateReadingTime(blog.description);
  const excerpt = stripMarkdown(blog.description);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md">
      <Link
        href={`/blogs/${blog.id}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100"
      >
        {imageUrl && !imageError ? (
          <img
            src={imageUrl}
            alt={blog.title}
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-stone-400">
            <ImageOff className="h-8 w-8 stroke-[1.5]" />
            <span className="text-xs font-medium">Image unavailable</span>
          </div>
        )}

        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-stone-800 shadow-sm backdrop-blur-sm">
            {blog.category || 'General'}
          </span>
          {blog.status === 'draft' && (
            <span className="rounded-full bg-amber-100/95 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-800 shadow-sm">
              Draft
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-stone-500">
          <span className="inline-flex items-center gap-1.5 uppercase tracking-wider">
            <Calendar className="h-3.5 w-3.5 text-stone-400" />
            <time dateTime={blog.publish_date}>
              {formatDisplayDate(blog.publish_date)}
            </time>
          </span>
          <span className="text-stone-300">·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-stone-400" />
            {readingMinutes} min read
          </span>
          <span className="text-stone-300">·</span>
          <span className="inline-flex items-center gap-1">
            <Eye className="h-3.5 w-3.5 text-stone-400" />
            {blog.views ?? 0}
          </span>
        </div>

        <Link href={`/blogs/${blog.id}`} className="mt-2.5 block">
          <h2 className="font-serif text-xl font-semibold leading-snug text-stone-900 transition-colors group-hover:text-stone-700 line-clamp-2">
            {blog.title}
          </h2>
        </Link>

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-stone-600 line-clamp-3">
          {excerpt}
        </p>

        <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4">
          <Link
            href={`/blogs/${blog.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-900 transition-colors hover:text-stone-600"
          >
            <Eye className="h-4 w-4" />
            <span>View Details</span>
          </Link>

          <div className="flex items-center gap-1.5">
            <Link
              href={`/blogs/${blog.id}/edit`}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900"
              aria-label={`Edit ${blog.title}`}
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit</span>
            </Link>

            <button
              type="button"
              onClick={() => onDeleteClick(blog)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 hover:text-red-700"
              aria-label={`Delete ${blog.title}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
