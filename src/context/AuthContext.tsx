'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  name: string;
  role: 'customer' | 'agent';
  identifier: string; // phone or username
}

interface AuthContextType {
  user: User | null;
  login: (identifier: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DUMMY_USERS: User[] = [
  {
    id: '1',
    name: 'Rahul Sharma',
    role: 'customer',
    identifier: '+919876543210',
  },
  {
    id: '2',
    name: 'Priya Patel',
    role: 'customer',
    identifier: '+919876543211',
  },
  {
    id: '3',
    name: 'Amit Kumar',
    role: 'agent',
    identifier: 'amit.kumar',
  },
  {
    id: '4',
    name: 'Sneha Singh',
    role: 'agent',
    identifier: 'sneha.singh',
  },
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem('krux_user');
    if (stored) setUser(JSON.parse(stored));
  }, []);

  const login = (identifier: string): boolean => {
    const found = DUMMY_USERS.find((u) => u.identifier === identifier);
    if (found) {
      setUser(found);
      localStorage.setItem('krux_user', JSON.stringify(found));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('krux_user');
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
