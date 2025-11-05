// src/components/ProtectedClient.tsx
'use client';
import React, { ReactNode, useEffect } from 'react';
import { useAuth } from '@/src/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function ProtectedClient({ children, role }: { children: ReactNode; role?: 'agent' | 'customer' }) {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.replace('/login');
      return;
    }
    if (role && user.role !== role) {
      // If wrong role, redirect to appropriate area
      router.replace(user.role === 'agent' ? '/support-dashboard' : '/customer-dashboard');
    }
  }, [user, router, role]);

  if (!user) return null; // avoid flicker; you can show loader here

  return <>{children}</>;
}
