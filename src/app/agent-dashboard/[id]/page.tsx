'use client';
import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Message, Ticket } from '../../../lib/types';

export default function TicketChatPage() {
  const { id } = useParams();
  const router = useRouter();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [reply, setReply] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mock tickets for now
  useEffect(() => {
    const mockTickets: Ticket[] = [
      {
        id: '1',
        customerId: 'c1',
        customerName: 'Aarav Sharma',
        status: 'open',
        createdAt: new Date(Date.now() - 1000 * 60 * 3).toISOString(),
        messages: [
          { id: 'm1', senderId: 'c1', senderName: 'Aarav', text: 'Hi, I need help with my order.', timestamp: new Date(Date.now() - 1000 * 60 * 3).toISOString() },
          { id: 'm2', senderId: 'a1', senderName: 'Agent Priya', text: 'Sure, can you share the order ID?', timestamp: Date.now() - 1000 * 60 * 2 },
        ],
      },
      {
        id: '2',
        customerId: 'c2',
        customerName: 'Bhumi Patel',
        status: 'in_progress',
        createdAt: Date.now() - 1000 * 60 * 10,
        messages: [
          { id: 'm3', senderId: 'c2', senderName: 'Bhumi', text: 'Payment not reflecting in dashboard.', timestamp: Date.now() - 1000 * 60 * 10 },
          { id: 'm4', senderId: 'a1', senderName: 'Agent Priya', text: 'I’m checking your payment logs now.', timestamp: Date.now() - 1000 * 60 * 8 },
        ],
      },
    ];

    const found = mockTickets.find(t => t.id === id);
    setTicket(found || null);
  }, [id]);

  // auto-scroll when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [ticket?.messages]);

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleSendReply = () => {
    if (!reply.trim() || !ticket) return;

    const newMsg: Message = {
      id: Math.random().toString(),
      senderId: 'a1',
      senderName: 'Agent Priya',
      text: reply.trim(),
      timestamp: Date.now(),
    };

    setTicket({
      ...ticket,
      messages: [...ticket.messages, newMsg],
    });

    setReply('');
    setIsTyping(false);
  };

  const handleTyping = (val: string) => {
    setReply(val);
    if (!isTyping) setIsTyping(true);
    // clear after 2s of inactivity
    setTimeout(() => setIsTyping(false), 2000);
  };

  if (!ticket)
    return (
      <div className="flex items-center justify-center h-screen text-lg text-gray-600">
        Ticket not found.
      </div>
    );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-gray-200 text-gray-700';
      default: return '';
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="p-4 bg-indigo-600 text-white flex justify-between items-center">
        <button onClick={() => router.back()} className="text-sm underline">← Back</button>
        <h1 className="text-lg font-semibold">
          Chat with {ticket.customerName}
        </h1>
        <span className={`text-xs px-3 py-1 rounded-full ${getStatusColor(ticket.status)}`}>
          {ticket.status.replace('_', ' ')}
        </span>
      </header>

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {ticket.messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.senderId === 'a1' ? 'justify-end' : 'justify-start'}`}>
            <div className="max-w-xs">
              <div
                className={`px-4 py-2 rounded-2xl ${
                  msg.senderId === 'a1'
                    ? 'bg-indigo-600 text-white rounded-br-none'
                    : 'bg-white text-gray-800 shadow-sm rounded-bl-none'
                }`}
              >
                {msg.text}
              </div>
              <p className="text-[10px] text-gray-400 mt-1 text-right">
                {formatTime(msg.timestamp)}
              </p>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
            <div className="px-4 py-2 bg-gray-200 rounded-2xl text-gray-600 text-sm animate-pulse">
              Agent is typing…
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Reply box */}
      <div className="p-4 bg-white border-t flex gap-2">
        <input
          value={reply}
          onChange={(e) => handleTyping(e.target.value)}
          placeholder="Type your reply..."
          className="flex-1 px-4 py-2 border rounded-full outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <button
          onClick={handleSendReply}
          className="bg-indigo-600 text-white px-4 py-2 rounded-full hover:bg-indigo-700 transition"
        >
          Send
        </button>
      </div>
    </div>
  );
}
