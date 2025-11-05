'use client';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function ProtectedRoute({
  children,
  role,
}: {
  children: React.ReactNode;
  role: 'customer' | 'agent';
}) {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.replace('/login');
    } else if (user.role !== role) {
      router.replace('/login');
    }
  }, [user, role, router]);

  if (!user || user.role !== role) return null; // ⏳ Wait while redirecting

  return <>{children}</>;
}
