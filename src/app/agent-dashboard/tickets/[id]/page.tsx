'use client';
import { useParams } from 'next/navigation';
import { useTickets } from '../../../../context/TicketContext';
import { useAuth } from '../../../../context/AuthContext';
import { useState, useEffect } from 'react';
import { Send } from 'lucide-react';
import { v4 as uuid } from 'uuid';

export default function AgentChatPage() {
  const { ticketId } = useParams();
  const { tickets, updateTicket } = useTickets();
  const { user } = useAuth();
  const [message, setMessage] = useState('');

  const ticket = tickets.find((t) => t.id === ticketId);

  useEffect(() => {
    if (ticket && ticket.status === 'open') {
      updateTicket(ticket.id, { status: 'in_progress' });
    }
  }, [ticket, updateTicket]);

  if (!ticket) return <p className="p-6">Ticket not found</p>;

  const handleSend = () => {
    if (!message.trim()) return;

    const newMsg = {
      id: uuid(),
      senderId: user?.id || '',
      senderName: user?.name || 'Agent',
      text: message.trim(),
      timestamp: Date.now(),
      type: 'agent',
    };

    updateTicket(ticket.id, {
      messages: [...ticket.messages, newMsg],
    });

    setMessage('');
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <header className="p-4 border-b bg-white dark:bg-gray-800 flex justify-between items-center">
        <h2 className="font-semibold">Chat with {ticket.customerName}</h2>
        <span className="text-sm text-gray-400">Ticket ID: {ticket.id}</span>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {ticket.messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${
              msg.type === 'agent' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-[70%] p-3 rounded-2xl ${
                msg.type === 'agent'
                  ? 'bg-blue-500 text-white rounded-br-none'
                  : msg.type === 'bot'
                  ? 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100'
                  : 'bg-green-200 dark:bg-green-700 text-gray-900 dark:text-gray-100'
              }`}
            >
              <p className="text-sm">{msg.text}</p>
              <p className="text-xs text-gray-300 mt-1">
                {new Date(msg.timestamp).toLocaleTimeString()}
              </p>
            </div>
          </div>
        ))}
      </div>

      <footer className="p-4 border-t bg-white dark:bg-gray-800 flex items-center gap-3">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your reply..."
          className="flex-1 p-2 rounded-lg bg-gray-100 dark:bg-gray-700 focus:outline-none"
        />
        <button
          onClick={handleSend}
          className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white transition"
        >
          <Send size={18} />
        </button>
      </footer>
    </div>
  );
}
