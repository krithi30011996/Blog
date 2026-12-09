import './globals.css';
import Navbar from '../components/Navbar';
import { ToastProvider } from '../components/ToastContext';
import { AuthProvider } from '../components/AuthContext';

export const metadata = {
  title: 'The Editorial — Blog Management Application',
  description:
    'A modern full-stack editorial blog management platform built with Next.js, Express, and MySQL.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col font-sans bg-stone-50 text-stone-900">
        <ToastProvider>
          <AuthProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <footer className="border-t border-stone-200/80 bg-white/60 py-8 mt-16">
              <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-stone-500 sm:flex-row sm:px-6 lg:px-8">
                <p className="font-serif text-sm font-medium text-stone-700">
                  The Editorial
                </p>
                <p>Full-Stack Blog Management · Next.js, Express &amp; MySQL</p>
              </div>
            </footer>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
