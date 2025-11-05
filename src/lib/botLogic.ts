import { v4 as uuid } from 'uuid';
import { Message, Ticket } from '@/src/types/models';

/**
 * 🤖 createBotReply()
 * This function handles simple chatbot responses based on user text.
 * It may also create a new support ticket if the customer requests a human agent.
 */

export function createBotReply(
  incoming: string,
  customerId: string,
  customerName: string
): {
  replies: Message[];
  createTicket?: Ticket | null;
} {
  const text = incoming.toLowerCase();
  const now = Date.now();

  const replies: Message[] = [];
  let createTicket: Ticket | null = null;

  // 🧠 Basic keyword-based logic
  if (/apply|application|start/i.test(text)) {
    replies.push({
      id: uuid(),
      senderId: 'bot',
      senderName: 'KruxBot 🤖',
      text:
        'To apply, we need your name, phone number, and documents. ' +
        'Which loan type are you interested in — Personal, Business, or MSME?',
      timestamp: now,
      type: 'bot',
    });
  } else if (/document|docs|documents/i.test(text)) {
    replies.push({
      id: uuid(),
      senderId: 'bot',
      senderName: 'KruxBot 🤖',
      text:
        'Required Documents:\n' +
        '• Personal Loan: ID, Address proof, Income proof\n' +
        '• Business Loan: Business registration, bank statements, etc.',
      timestamp: now,
      type: 'bot',
    });
  } else if (/status|application status|check status/i.test(text)) {
    replies.push({
      id: uuid(),
      senderId: 'bot',
      senderName: 'KruxBot 🤖',
      text:
        'Please provide your Application ID (for demo, try using “12345”).',
      timestamp: now,
      type: 'bot',
    });
  } else if (/human|agent|representative|support/i.test(text)) {
    // 🧾 Create a new support ticket for human escalation
    createTicket = {
      id: uuid(),
      customerId,
      customerName,
      status: 'open',
      createdAt: now,
      messages: [
        {
          id: uuid(),
          senderId: customerId,
          senderName: customerName,
          text: 'Customer requested human support.',
          timestamp: now,
          type: 'customer',
        },
      ],
    };

    replies.push({
      id: uuid(),
      senderId: 'bot',
      senderName: 'KruxBot 🤖',
      text:
        "I've created a ticket and our support team will join shortly. " +
        'Please wait while we connect you to an agent.',
      timestamp: now,
      type: 'bot',
    });
  } else {
    // 🗣️ Default fallback response
    replies.push({
      id: uuid(),
      senderId: 'bot',
      senderName: 'KruxBot 🤖',
      text:
        "I'm sorry, I didn’t understand that. You can ask about ‘apply’, ‘documents’, ‘status’, or request to speak with a human agent.",
      timestamp: now,
      type: 'bot',
    });
  }

  // ✅ Return both the bot's replies and optional ticket
  return { replies, createTicket };
}
