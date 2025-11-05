'use client';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Sun, Moon } from 'lucide-react';
import Link from 'next/link';

export default function Navbar() {
  const pathname = usePathname();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Hide navbar on dashboard pages (they have their own headers)
  const hideNavbarPaths = [
    '/customer-dashboard',
    '/customer-chat',
    '/support-dashboard',
    '/agent-dashboard',
    '/login',
  ];

  const shouldHideNavbar = hideNavbarPaths.some(path => pathname?.startsWith(path));

  useEffect(() => {
    const saved = localStorage.getItem('theme');
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initial = saved || (systemDark ? 'dark' : 'light');
    setTheme(initial);
    document.documentElement.classList.toggle('dark', initial === 'dark');
  }, []);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    localStorage.setItem('theme', next);
  };

  // Don't render navbar on dashboard pages
  if (shouldHideNavbar) {
    return null;
  }

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between px-6 py-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg shadow-sm transition-colors">
      <Link href="/" className="text-xl font-semibold dark:text-white">
        KRUX Finance
      </Link>

      <button
        onClick={toggleTheme}
        className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
      >
        {theme === 'dark' ? (
          <Sun className="text-yellow-400" size={20} />
        ) : (
          <Moon className="text-gray-800" size={20} />
        )}
      </button>
    </nav>
  );
}
