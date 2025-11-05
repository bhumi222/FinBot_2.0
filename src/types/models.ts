/**
 * 📦 models.ts
 * Central TypeScript type definitions for the KRUX Finance Chat System.
 * Keeps app data structured and consistent across contexts and components.
 */

/**
 * 👥 User Roles
 * - customer: End-user chatting with support bot or agent.
 * - agent: Support team member handling tickets.
 */
export type Role = 'customer' | 'agent';

/**
 * 🧑‍💼 User Model
 * Represents both customers and agents.
 */
export interface User {
  id: string;     // phone (for customer) or username (for agent)
  name: string;   // display name
  role: Role;     // either 'customer' or 'agent'
}

/**
 * 💬 Message Model
 * Represents each chat message exchanged between users, agents, or the bot.
 */
export interface Message {
  id: string;           // unique message id (uuid)
  senderId: string;     // who sent the message
  senderName: string;   // name of sender
  text: string;         // message content
  timestamp: number;    // when the message was sent
  type?: 'bot' | 'customer' | 'agent';  // message origin
}

/**
 * 🎫 Ticket Model
 * Represents a support conversation escalated from a customer to a human agent.
 */
export interface Ticket {
  id: string;                // unique ticket id
  customerId: string;        // which customer opened it
  customerName: string;      // name of the customer
  status: 'open' | 'in_progress' | 'resolved';  // ticket state
  messages: Message[];       // chat messages related to this ticket
  createdAt: number;         // when the ticket was created
}
