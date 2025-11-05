// src/data/mockUsers.ts
import type { User, Role } from '@/src/types/models';

export const mockUsers: User[] = [
  // customers (login by phone)
  { id: '+919876543210', name: 'Rahul Sharma', role: 'customer' as Role },
  { id: '+919876543211', name: 'Priya Patel', role: 'customer' as Role },

  // agents (login by username)
  { id: 'amit.kumar', name: 'Amit Kumar', role: 'agent' as Role },
  { id: 'sneha.singh', name: 'Sneha Singh', role: 'agent' as Role },
];
