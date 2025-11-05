'use client';
import { useEffect, useState } from 'react';
import { User } from 'lucide-react';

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
  status: 'open' | 'in_progress' | 'closed';
}

export default function AgentDashboard() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);

  // Load tickets
  useEffect(() => {
    const saved: Ticket[] = JSON.parse(localStorage.getItem('tickets') || '[]');
    setTickets(saved);
  }, []);

  // Auto-update from localStorage
  useEffect(() => {
    const interval = setInterval(() => {
      const saved: Ticket[] = JSON.parse(localStorage.getItem('tickets') || '[]');
      setTickets(saved);
      if (activeTicket) {
        const updated = saved.find(t => t.id === activeTicket.id);
        if (updated) setActiveTicket(updated);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [activeTicket]);

  const selectTicket = (ticket: Ticket) => {
    setActiveTicket(ticket);
  };

  const updateTicketMessages = (newMsg: Message) => {
    if (!activeTicket) return;
    const updatedTickets = tickets.map(t =>
      t.id === activeTicket.id ? { ...t, messages: [...t.messages, newMsg] } : t
    );
    setTickets(updatedTickets);
    setActiveTicket({ ...activeTicket, messages: [...activeTicket.messages, newMsg] });
    localStorage.setItem('tickets', JSON.stringify(updatedTickets));
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* Sidebar */}
      <aside className="w-1/3 border-r border-gray-300 dark:border-gray-700 p-4 overflow-y-auto">
        <h2 className="text-lg font-semibold mb-4 text-indigo-600 dark:text-indigo-400">🎟️ Customer Requests</h2>
        {tickets.length === 0 ? (
          <p className="text-gray-500">No tickets</p>
        ) : (
          tickets.map(ticket => (
            <div
              key={ticket.id}
              className={`p-3 cursor-pointer rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-800 ${
                activeTicket?.id === ticket.id ? 'bg-indigo-50 dark:bg-indigo-800' : 'bg-white dark:bg-gray-800'
              }`}
              onClick={() => selectTicket(ticket)}
            >
              <div className="flex items-center gap-3">
                <User size={20} className="text-indigo-600" />
                <div>
                  <h3 className="font-semibold">{ticket.username}</h3>
                  <p className="text-xs text-gray-500 truncate max-w-[180px]">
                    {ticket.messages.length > 0 ? ticket.messages[ticket.messages.length - 1].text : 'No messages yet'}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </aside>

      {/* Chat Area */}
            <div className="flex-1 flex flex-col">
        {activeTicket ? (
          <>
            {/* Chat Header */}
            <header className="bg-indigo-600 text-white p-4 flex items-center gap-2">
              <User size={20} />
              <h2 className="font-semibold">Chat with {activeTicket.username}</h2>
            </header>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white dark:bg-gray-800">
              {activeTicket.messages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'agent' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`px-3 py-2 rounded-lg text-sm shadow ${
                      msg.sender === 'agent'
                        ? 'bg-indigo-600 text-white rounded-br-none'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Input to send message */}
            <form
              className="flex items-center gap-2 border-t border-gray-300 dark:border-gray-700 p-3 bg-gray-50 dark:bg-gray-900"
              onSubmit={e => {
                e.preventDefault();
                const input = (e.currentTarget.elements[0] as HTMLInputElement).value;
                if (!input.trim()) return;
                const newMsg: Message = {
                  id: Date.now() + '_' + Math.random(),
                  sender: 'agent',
                  text: input,
                  timestamp: Date.now(),
                };
                updateTicketMessages(newMsg);
                (e.currentTarget.elements[0] as HTMLInputElement).value = '';
              }}
            >
              <input
                type="text"
                placeholder="Type a reply..."
                className="flex-1 p-2 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 outline-none"
              />
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md">
                Send
              </button>
            </form>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center flex-1 text-gray-500">
            <p>Select a ticket to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
}

