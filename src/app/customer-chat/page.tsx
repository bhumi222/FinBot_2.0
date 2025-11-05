'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot } from 'lucide-react';
import { v4 as uuid } from 'uuid';

interface Message {
  id: string;
  sender: 'user' | 'agent' | 'bot';
  text: string;
  timestamp: number;
}

interface Ticket {
  id: string;
  userId: string;
  username: string;
  messages: Message[];
  status: 'open' | 'in_progress' | 'resolved';
}

interface CustomerChatProps {
  username: string;
  userId: string;
}

export default function CustomerChat({ username, userId }: CustomerChatProps) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [showAgentButton, setShowAgentButton] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load ticket on mount
  useEffect(() => {
    const tickets: Ticket[] = JSON.parse(localStorage.getItem('tickets') || '[]');
    const ticket = tickets.find((t) => t.userId === userId);
    if (ticket) {
      setTicketId(ticket.id);
      setMessages(ticket.messages);
    }
  }, [userId]);

  // Poll tickets for live updates from agent
  useEffect(() => {
    const interval = setInterval(() => {
      const tickets: Ticket[] = JSON.parse(localStorage.getItem('tickets') || '[]');
      const ticket = tickets.find((t) => t.userId === userId);
      if (ticket) setMessages(ticket.messages);
    }, 1000);
    return () => clearInterval(interval);
  }, [userId]);

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const saveTicket = (updatedMessages: Message[], status: Ticket['status'] = 'open') => {
    const tickets: Ticket[] = JSON.parse(localStorage.getItem('tickets') || '[]');
    let ticket = tickets.find((t) => t.userId === userId);

    if (ticket) {
      ticket.messages = updatedMessages;
      ticket.status = status;
    } else {
      const id = 'TCKT_' + Date.now();
      ticket = { id, userId, username, messages: updatedMessages, status };
      tickets.push(ticket);
      setTicketId(id);
    }

    localStorage.setItem('tickets', JSON.stringify(tickets));
    return ticket.id;
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newMsg: Message = { id: uuid(), sender: 'user', text: input, timestamp: Date.now() };
    const updated = [...messages, newMsg];
    setMessages(updated);
    saveTicket(updated);
    setInput('');
    simulateBotResponse(input, updated);
  };

  const simulateBotResponse = (userText: string, updated: Message[]) => {
    setIsTyping(true);
    setShowAgentButton(false);

    setTimeout(() => {
      let reply = '';
      if (userText.toLowerCase().includes('loan')) {
        reply = 'We offer Home, Car, and Personal loans. Choose 1️⃣ Home 2️⃣ Car 3️⃣ Personal';
      } else if (userText.includes('1')) {
        reply = '🏠 Home Loan: Interest 8.5%. Eligibility or docs info?';
      } else if (userText.includes('2')) {
        reply = '🚗 Car Loan: Tenure up to 5 years. Need interest or eligibility info?';
      } else if (userText.includes('3')) {
        reply = '💰 Personal Loan up to ₹5L. Apply or docs info?';
      } else if (userText.toLowerCase().includes('apply') || userText.toLowerCase().includes('agent')) {
        reply = 'Our agent will assist you shortly. 👩‍💼';
        setShowAgentButton(true);
      } else {
        reply = 'I did not get that. Ask about loans or say "agent" to connect.';
      }

      const botMsg: Message = { id: uuid(), sender: 'bot', text: reply, timestamp: Date.now() };
      const newUpdated = [...updated, botMsg];
      setMessages(newUpdated);
      saveTicket(newUpdated);
      setIsTyping(false);
    }, 1000);
  };

  const handleConnectAgent = () => {
    saveTicket(messages, 'open'); // create ticket if not exists
    setShowAgentButton(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <header className="bg-indigo-600 text-white py-4 px-6 text-center font-semibold shadow-lg">
        💬 Krux Customer Chat
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`px-3 py-2 rounded-xl text-sm shadow ${
                  msg.sender === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-none'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-none'
                }`}
              >
                {msg.text}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <div className="flex items-center gap-2 text-gray-500">
            <Bot size={18} /> Bot is typing...
          </div>
        )}

        {showAgentButton && (
          <div className="flex justify-center mt-3">
            <button
              onClick={handleConnectAgent}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl"
            >
              🔗 Connect to Agent
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form
        onSubmit={handleSend}
        className="flex items-center gap-2 border-t border-gray-300 dark:border-gray-700 p-3 bg-gray-50 dark:bg-gray-900"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your loan..."
          className="flex-1 bg-transparent outline-none p-2 rounded-md border border-gray-300 dark:border-gray-700"
        />
        <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-md">
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
