// lib/types.ts
export type UserRole = 'customer' | 'agent';

export type UserSession = {
  id: string;
  name: string;
  phone?: string;
  username?: string;
  role: UserRole;
};

export type Message = {
  id: string;
  from: 'customer' | 'bot' | 'agent' | 'system';
  senderId?: string;
  text: string;
  timestamp: string;
  metadata?: Record<string, any>;
  internalNote?: boolean;
};

export type TicketStatus = 'open' | 'in_progress' | 'escalated' | 'resolved';

export type Ticket = {
  id: string;
  customerId: string;
  subject?: string;
  priority?: 'low' | 'medium' | 'high';
  category?: string;
  status: TicketStatus;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
  assignedAgentId?: string | null;
  internalNotes?: Message[];
};
