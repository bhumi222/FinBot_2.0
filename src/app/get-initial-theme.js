// app/get-initial-theme.js
export function getInitialThemeClass() {
  try {
    if (typeof window === 'undefined') {
      return 'light'; // default for SSR
    }

    // Check localStorage first
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme) {
      return storedTheme === 'dark' ? 'dark' : 'light';
    }

    // Otherwise, use system preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  } catch (error) {
    console.error('Error determining initial theme:', error);
    return 'light';
  }
}
