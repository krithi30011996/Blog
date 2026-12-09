'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Bold,
  Calendar,
  Code,
  Eye,
  FileText,
  Heading2,
  ImagePlus,
  Italic,
  Link2,
  List,
  Loader2,
  Quote,
  Tag,
  Type,
  Upload,
  X,
} from 'lucide-react';
import MarkdownRenderer from './MarkdownRenderer';
import { getImageUrl } from '../services/blogService';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const CATEGORIES = [
  'General',
  'Engineering',
  'Design',
  'Database',
  'Security',
  'Tutorial',
  'Opinion',
];

export default function BlogForm({
  mode = 'create',
  initialData = null,
  onSubmit,
  isSubmitting = false,
}) {
  const isEdit = mode === 'edit';
  const textareaRef = useRef(null);

  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(
    initialData?.description || ''
  );
  const [category, setCategory] = useState(initialData?.category || 'General');
  const [status, setStatus] = useState(initialData?.status || 'published');
  const [publishDate, setPublishDate] = useState(
    initialData?.publish_date || new Date().toISOString().slice(0, 10)
  );
  const [editorTab, setEditorTab] = useState('write');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(
    initialData?.image ? getImageUrl(initialData.image) : null
  );
  const [previewError, setPreviewError] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setDescription(initialData.description || '');
      setCategory(initialData.category || 'General');
      setStatus(initialData.status || 'published');
      setPublishDate(
        initialData.publish_date || new Date().toISOString().slice(0, 10)
      );
      setPreviewUrl(initialData.image ? getImageUrl(initialData.image) : null);
      setPreviewError(false);
    }
  }, [initialData]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function applyMarkdown(prefix, suffix = '', placeholder = 'text') {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? description.length;
    const end = el.selectionEnd ?? description.length;
    const selected = description.slice(start, end) || placeholder;
    const nextValue =
      description.slice(0, start) +
      prefix +
      selected +
      suffix +
      description.slice(end);
    setDescription(nextValue);
    if (errors.description) {
      setErrors((p) => ({ ...p, description: undefined }));
    }
    setTimeout(() => {
      el.focus();
      const cursorPos = start + prefix.length + selected.length + suffix.length;
      el.setSelectionRange(cursorPos, cursorPos);
    }, 0);
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        image:
          'Invalid file type. Please choose a JPG, JPEG, PNG, or WEBP image.',
      }));
      event.target.value = '';
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setErrors((prev) => ({
        ...prev,
        image: 'Image size must be 5 MB or less.',
      }));
      event.target.value = '';
      return;
    }

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setPreviewError(false);
    setErrors((prev) => ({ ...prev, image: undefined }));
  }

  function handleClearNewImage() {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(null);
    setPreviewUrl(
      isEdit && initialData?.image ? getImageUrl(initialData.image) : null
    );
    setPreviewError(false);
  }

  function validate() {
    const nextErrors = {};
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!trimmedTitle) {
      nextErrors.title = 'Title is required.';
    } else if (trimmedTitle.length < 3) {
      nextErrors.title = 'Title must be at least 3 characters.';
    } else if (trimmedTitle.length > 255) {
      nextErrors.title = 'Title must not exceed 255 characters.';
    }

    if (!trimmedDescription) {
      nextErrors.description = 'Description is required.';
    } else if (trimmedDescription.length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.';
    }

    if (!publishDate) {
      nextErrors.publish_date = 'Publish date is required.';
    } else {
      const parsed = new Date(`${publishDate}T00:00:00`);
      if (Number.isNaN(parsed.getTime())) {
        nextErrors.publish_date = 'Please select a valid date.';
      }
    }

    if (!isEdit && !imageFile) {
      nextErrors.image = 'Please select a cover image.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleFormSubmit(event) {
    event.preventDefault();
    if (!validate()) return;

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('category', category);
    formData.append('status', status);
    formData.append('publish_date', publishDate);
    if (imageFile) {
      formData.append('image', imageFile);
    }

    await onSubmit(formData, setErrors);
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      className="space-y-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8"
    >
      {/* Title */}
      <div>
        <label
          htmlFor="title"
          className="flex items-center gap-2 text-sm font-medium text-stone-800"
        >
          <Type className="h-4 w-4 text-stone-400" />
          <span>Blog Title</span>
          <span className="text-red-500">*</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
          }}
          placeholder="Enter a compelling headline..."
          className={`mt-2 w-full rounded-xl border bg-stone-50/50 px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
            errors.title
              ? 'border-red-400 focus:ring-red-200'
              : 'border-stone-200 focus:border-stone-400 focus:ring-stone-200'
          }`}
        />
        {errors.title && (
          <p className="mt-1.5 text-xs font-medium text-red-600">
            {errors.title}
          </p>
        )}
      </div>

      {/* Category, Status & Publish Date */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div>
          <label
            htmlFor="category"
            className="flex items-center gap-2 text-sm font-medium text-stone-800"
          >
            <Tag className="h-4 w-4 text-stone-400" />
            <span>Category</span>
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-3 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-200"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="status"
            className="flex items-center gap-2 text-sm font-medium text-stone-800"
          >
            <Eye className="h-4 w-4 text-stone-400" />
            <span>Status</span>
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-3 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-200"
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="publish_date"
            className="flex items-center gap-2 text-sm font-medium text-stone-800"
          >
            <Calendar className="h-4 w-4 text-stone-400" />
            <span>Publish Date</span>
            <span className="text-red-500">*</span>
          </label>
          <input
            id="publish_date"
            name="publish_date"
            type="date"
            value={publishDate}
            onChange={(e) => {
              setPublishDate(e.target.value);
              if (errors.publish_date) {
                setErrors((p) => ({ ...p, publish_date: undefined }));
              }
            }}
            className={`mt-2 w-full rounded-xl border bg-stone-50/50 px-3.5 py-3 text-sm text-stone-900 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
              errors.publish_date
                ? 'border-red-400 focus:ring-red-200'
                : 'border-stone-200 focus:border-stone-400 focus:ring-stone-200'
            }`}
          />
          {errors.publish_date && (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {errors.publish_date}
            </p>
          )}
        </div>
      </div>

      {/* Markdown Description Editor */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="description"
            className="flex items-center gap-2 text-sm font-medium text-stone-800"
          >
            <FileText className="h-4 w-4 text-stone-400" />
            <span>Content (Markdown supported)</span>
            <span className="text-red-500">*</span>
          </label>

          <div className="inline-flex rounded-lg bg-stone-100 p-0.5 text-xs font-medium">
            <button
              type="button"
              onClick={() => setEditorTab('write')}
              className={`rounded-md px-3 py-1 transition-colors ${
                editorTab === 'write'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              Write
            </button>
            <button
              type="button"
              onClick={() => setEditorTab('preview')}
              className={`rounded-md px-3 py-1 transition-colors ${
                editorTab === 'preview'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              Preview
            </button>
          </div>
        </div>

        {editorTab === 'write' ? (
          <div
            className={`mt-2 overflow-hidden rounded-xl border bg-stone-50/50 focus-within:bg-white focus-within:ring-2 transition-all ${
              errors.description
                ? 'border-red-400 focus-within:ring-red-200'
                : 'border-stone-200 focus-within:border-stone-400 focus-within:ring-stone-200'
            }`}
          >
            <div className="flex flex-wrap items-center gap-1 border-b border-stone-200 bg-stone-100/70 px-3 py-2">
              <button
                type="button"
                onClick={() => applyMarkdown('## ', '', 'Section Heading')}
                className="rounded-lg p-1.5 text-stone-600 hover:bg-white hover:text-stone-900"
                title="Heading"
              >
                <Heading2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => applyMarkdown('**', '**', 'bold text')}
                className="rounded-lg p-1.5 text-stone-600 hover:bg-white hover:text-stone-900"
                title="Bold"
              >
                <Bold className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => applyMarkdown('*', '*', 'italic text')}
                className="rounded-lg p-1.5 text-stone-600 hover:bg-white hover:text-stone-900"
                title="Italic"
              >
                <Italic className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => applyMarkdown('> ', '', 'Quote')}
                className="rounded-lg p-1.5 text-stone-600 hover:bg-white hover:text-stone-900"
                title="Blockquote"
              >
                <Quote className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => applyMarkdown('- ', '', 'List item')}
                className="rounded-lg p-1.5 text-stone-600 hover:bg-white hover:text-stone-900"
                title="Bullet list"
              >
                <List className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => applyMarkdown('`', '`', 'code')}
                className="rounded-lg p-1.5 text-stone-600 hover:bg-white hover:text-stone-900"
                title="Inline code"
              >
                <Code className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => applyMarkdown('[', '](https://example.com)', 'link text')}
                className="rounded-lg p-1.5 text-stone-600 hover:bg-white hover:text-stone-900"
                title="Link"
              >
                <Link2 className="h-4 w-4" />
              </button>
            </div>

            <textarea
              ref={textareaRef}
              id="description"
              name="description"
              rows={8}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) {
                  setErrors((p) => ({ ...p, description: undefined }));
                }
              }}
              placeholder="Write your article using Markdown (# Headings, **bold**, *italic*, > quotes, - lists)..."
              className="w-full resize-y bg-transparent px-4 py-3 text-sm leading-relaxed text-stone-900 placeholder:text-stone-400 focus:outline-none"
            />
          </div>
        ) : (
          <div className="mt-2 min-h-[220px] rounded-xl border border-stone-200 bg-stone-50/40 p-5">
            {description.trim() ? (
              <MarkdownRenderer content={description} />
            ) : (
              <p className="text-sm italic text-stone-400">
                Nothing to preview yet. Switch to Write to add content.
              </p>
            )}
          </div>
        )}

        {errors.description && (
          <p className="mt-1.5 text-xs font-medium text-red-600">
            {errors.description}
          </p>
        )}
      </div>

      {/* Image Upload & Preview */}
      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-stone-800">
          <ImagePlus className="h-4 w-4 text-stone-400" />
          <span>
            {isEdit ? 'Cover Image (Optional replacement)' : 'Cover Image'}
          </span>
          {!isEdit && <span className="text-red-500">*</span>}
        </label>

        {previewUrl && !previewError ? (
          <div className="mt-3 overflow-hidden rounded-xl border border-stone-200 bg-stone-50">
            <div className="relative aspect-[16/9] max-h-72 w-full bg-stone-100">
              <img
                src={previewUrl}
                alt="Blog cover preview"
                onError={() => setPreviewError(true)}
                className="h-full w-full object-cover"
              />
              {imageFile && (
                <button
                  type="button"
                  onClick={handleClearNewImage}
                  className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-stone-900/80 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-stone-900"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{isEdit ? 'Revert Image' : 'Remove'}</span>
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 px-4 py-3 text-xs text-stone-600">
              <span>
                {imageFile
                  ? `Selected: ${imageFile.name} (${(
                      imageFile.size /
                      (1024 * 1024)
                    ).toFixed(2)} MB)`
                  : 'Current uploaded image'}
              </span>
              <label className="cursor-pointer font-medium text-stone-900 underline underline-offset-4 hover:text-stone-600">
                <span>Choose different image</span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </div>
          </div>
        ) : (
          <label
            className={`mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
              errors.image
                ? 'border-red-300 bg-red-50/40 hover:bg-red-50/60'
                : 'border-stone-200 bg-stone-50/60 hover:border-stone-300 hover:bg-stone-100/60'
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-stone-200 bg-white shadow-sm">
              <Upload className="h-5 w-5 text-stone-600" />
            </div>
            <p className="mt-3 text-sm font-medium text-stone-800">
              Click to upload a cover image
            </p>
            <p className="mt-1 text-xs text-stone-500">
              JPG, JPEG, PNG, or WEBP up to 5 MB
            </p>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        )}

        {errors.image && (
          <p className="mt-1.5 text-xs font-medium text-red-600">
            {errors.image}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-stone-100 pt-6 sm:flex-row sm:items-center sm:justify-end">
        <Link
          href={isEdit && initialData?.id ? `/blogs/${initialData.id}` : '/'}
          className="inline-flex items-center justify-center rounded-xl border border-stone-200 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-6 py-2.5 text-sm font-medium text-stone-50 shadow-sm transition-all hover:bg-stone-800 disabled:opacity-60"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>
            {isSubmitting
              ? isEdit
                ? 'Updating...'
                : status === 'draft'
                  ? 'Saving Draft...'
                  : 'Publishing...'
              : isEdit
                ? 'Update Blog'
                : status === 'draft'
                  ? 'Save as Draft'
                  : 'Publish Blog'}
          </span>
        </button>
      </div>
    </form>
  );
}
