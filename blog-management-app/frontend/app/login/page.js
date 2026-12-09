'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, KeyRound, Loader2, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../../components/AuthContext';
import { useToast } from '../../components/ToastContext';
import { extractErrorMessage } from '../../services/blogService';

export default function LoginPage() {
  const router = useRouter();
  const { login, register } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isRegister = mode === 'register';

  function fillDemoCredentials() {
    setMode('login');
    setEmail('admin@editorial.local');
    setPassword('admin1234');
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (isRegister && name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (!email.trim()) {
      setError('Email is required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isRegister) {
        await register({
          name: name.trim(),
          email: email.trim(),
          password,
        });
        showToast('Account created and signed in.', 'success');
      } else {
        await login({
          email: email.trim(),
          password,
        });
        showToast('Signed in successfully.', 'success');
      }
      router.push('/');
    } catch (err) {
      const msg = extractErrorMessage(err, 'Authentication failed.');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Home</span>
      </Link>

      <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-900 text-stone-50">
            <KeyRound className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-serif text-2xl font-semibold text-stone-900">
              {isRegister ? 'Create Account' : 'Sign In'}
            </h1>
            <p className="text-xs text-stone-500">
              {isRegister
                ? 'Register a new account to manage stories & drafts'
                : 'Sign in to your account to manage stories & drafts'}
            </p>
          </div>
        </div>

        <div className="mt-6 flex rounded-xl bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-all ${
              !isRegister
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-all ${
              isRegister
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            Create Account
          </button>
        </div>

        {!isRegister && (
          <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-600">
            <div>
              <p className="font-semibold text-stone-800">Demo Admin</p>
              <p className="mt-0.5">admin@editorial.local · admin1234</p>
            </div>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="shrink-0 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 font-medium text-stone-800 transition-colors hover:bg-stone-100"
            >
              Auto-fill
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isRegister && (
            <div>
              <label
                htmlFor="name"
                className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-600"
              >
                <User className="h-3.5 w-3.5" />
                <span>Full Name</span>
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Editorial Admin"
                className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4 py-2.5 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-200"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-600"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Email</span>
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@editorial.local"
              className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4 py-2.5 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-200"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-600"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Password</span>
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4 py-2.5 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-200"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-medium text-stone-50 shadow-sm transition-all hover:bg-stone-800 disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>
              {isSubmitting
                ? isRegister
                  ? 'Creating Account...'
                  : 'Signing In...'
                : isRegister
                  ? 'Create Account'
                  : 'Sign In'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
