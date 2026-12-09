'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BookOpen, LogIn, LogOut, Plus, UserCheck } from 'lucide-react';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const isNewPage = pathname === '/blogs/new';

  function handleLogout() {
    logout();
    showToast('Signed out.', 'success');
    if (pathname.includes('/new') || pathname.includes('/edit')) {
      router.push('/');
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-stone-50/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 text-stone-900 transition-opacity hover:opacity-80"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-stone-900 text-stone-50 shadow-sm">
            <BookOpen className="h-4 w-4" />
          </span>
          <div className="flex flex-col">
            <span className="font-serif text-xl font-semibold tracking-tight leading-none">
              The Editorial
            </span>
            <span className="text-[11px] uppercase tracking-[0.18em] text-stone-500 mt-1">
              Blog Management
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-2.5 sm:gap-4">
          <Link
            href="/"
            className={`hidden sm:inline-block text-sm font-medium transition-colors ${
              pathname === '/'
                ? 'text-stone-900'
                : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            All Stories
          </Link>

          {!isNewPage && (
            <Link
              href="/blogs/new"
              className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 shadow-sm transition-all hover:bg-stone-800 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              <span>Add New Blog</span>
            </Link>
          )}

          {isAuthenticated ? (
            <>
              <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700">
                <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                <span>{user?.name}</span>
              </span>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100"
                title="Sign Out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 shadow-sm transition-all hover:bg-stone-100"
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
