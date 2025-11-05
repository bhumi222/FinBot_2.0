'use client';

import { useEffect, useState, useRef } from 'react';
import { Send, User, AlertCircle, CheckCircle, Clock, MessageCircle, LogOut, Info } from 'lucide-react';
import { v4 as uuid } from 'uuid';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

interface Message {
  id: string;
  sender: 'user' | 'agent' | 'bot';
  senderId?: string; // Unique ID for agent/user
  senderName?: string; // Display name
  text: string;
  timestamp: number;
}

interface Chat {
  id: string;
  userId: string;
  username: string;
  messages: Message[];
  ticketId?: string | null;
  createdAt: number;
  updatedAt: number;
}

interface Ticket {
  id: string;
  userId: string;
  username: string;
  chatId: string; // Link to chat
  messages: Message[];
  status: 'open' | 'in_progress' | 'resolved';
  priority?: 'low' | 'medium' | 'high';
  createdAt: number;
}

export default function SupportDashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);
  const [input, setInput] = useState('');
  const [showChatId, setShowChatId] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const previousMessagesLengthRef = useRef<number>(0);

  // Redirect if not agent
  useEffect(() => {
    if (!user) {
      router.push('/login?role=agent');
      return;
    }
    if (user.role !== 'agent') {
      router.push('/customer-chat');
      return;
    }
  }, [user, router]);

  // Load tickets
  useEffect(() => {
    const saved: Ticket[] = JSON.parse(localStorage.getItem('tickets') || '[]');
    // Sort by priority and creation time
    const sorted = saved.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      const aPriority = priorityOrder[a.priority || 'medium'];
      const bPriority = priorityOrder[b.priority || 'medium'];
      if (aPriority !== bPriority) return bPriority - aPriority;
      return b.createdAt - a.createdAt;
    });
    setTickets(sorted);
  }, []);

  // Auto-update from localStorage (real-time sync)
  useEffect(() => {
    const interval = setInterval(() => {
      const saved: Ticket[] = JSON.parse(localStorage.getItem('tickets') || '[]');
      const sorted = saved.sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        const aPriority = priorityOrder[a.priority || 'medium'];
        const bPriority = priorityOrder[b.priority || 'medium'];
        if (aPriority !== bPriority) return bPriority - aPriority;
        return b.createdAt - a.createdAt;
      });
      setTickets(sorted);
      if (activeTicket) {
        const updated = sorted.find(t => t.id === activeTicket.id);
        if (updated) {
          const previousLength = previousMessagesLengthRef.current;
          const newLength = updated.messages.length;
          
          // Only update if messages changed
          if (newLength !== previousLength) {
            const wasAtBottom = isNearBottom();
            setActiveTicket(updated);
            previousMessagesLengthRef.current = newLength;
            
            // Only auto-scroll if user was already at bottom
            if (wasAtBottom) {
              setTimeout(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }
          }
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [activeTicket]);

  // Check if user is near bottom of scroll container
  const isNearBottom = () => {
    if (!messagesContainerRef.current) return true;
    const container = messagesContainerRef.current;
    const threshold = 100; // pixels from bottom
    return container.scrollHeight - container.scrollTop - container.clientHeight < threshold;
  };

  // Auto scroll when ticket is selected or messages change
  useEffect(() => {
    if (activeTicket) {
      const currentLength = activeTicket.messages.length;
      const previousLength = previousMessagesLengthRef.current;
      
      // Only scroll if new messages were added and user is at bottom
      if (currentLength > previousLength && isNearBottom()) {
        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
      
      previousMessagesLengthRef.current = currentLength;
    }
  }, [activeTicket?.messages.length]);

  const selectTicket = (ticket: Ticket) => {
    setActiveTicket(ticket);
    previousMessagesLengthRef.current = ticket.messages.length;
    // Update status to in_progress when agent selects
    if (ticket.status === 'open') {
      updateTicketStatus(ticket.id, 'in_progress');
    }
    // Scroll to bottom when selecting a new ticket
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const updateTicketStatus = (ticketId: string, status: Ticket['status']) => {
    const updatedTickets = tickets.map(t =>
      t.id === ticketId ? { ...t, status } : t
    );
    setTickets(updatedTickets);
    localStorage.setItem('tickets', JSON.stringify(updatedTickets));
    if (activeTicket?.id === ticketId) {
      setActiveTicket({ ...activeTicket, status });
    }
  };

  const updateTicketMessages = (newMsg: Message) => {
    if (!activeTicket) return;
    const updatedTickets = tickets.map(t =>
      t.id === activeTicket.id ? { ...t, messages: [...t.messages, newMsg] } : t
    );
    setTickets(updatedTickets);
    localStorage.setItem('tickets', JSON.stringify(updatedTickets));
    setActiveTicket({ ...activeTicket, messages: [...activeTicket.messages, newMsg] });
    
    // Also update the linked chat with the new message
    if (activeTicket.chatId) {
      const chats: Chat[] = JSON.parse(localStorage.getItem(`chats_${activeTicket.userId}`) || '[]');
      const chatIndex = chats.findIndex(c => c.id === activeTicket.chatId);
      if (chatIndex !== -1) {
        chats[chatIndex].messages = [...updatedTickets.find(t => t.id === activeTicket.id)!.messages];
        chats[chatIndex].updatedAt = Date.now();
        localStorage.setItem(`chats_${activeTicket.userId}`, JSON.stringify(chats));
      }
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeTicket || !user) return;

    const newMsg: Message = {
      id: uuid(),
      sender: 'agent',
      senderId: user.id, // Unique agent ID
      senderName: user.name || 'Support Agent', // Agent name
      text: input.trim(),
      timestamp: Date.now(),
    };
    updateTicketMessages(newMsg);
    setInput('');
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default:
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  if (!user || user.role !== 'agent') {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* Left Panel: Ticket Queue */}
      <aside className="w-1/3 border-r border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-y-auto flex flex-col">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
              🎟️ Support Dashboard
            </h2>
            <button
              onClick={() => {
                logout();
                router.push('/login?role=agent');
              }}
              className="flex items-center gap-2 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg transition text-sm"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
          <p className="text-sm text-gray-500">
            {tickets.filter(t => t.status === 'open').length} open tickets
          </p>
        </div>

        {tickets.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <MessageCircle size={48} className="mx-auto mb-4 opacity-50" />
            <p>No tickets available</p>
            <p className="text-xs mt-2">Customer requests will appear here</p>
          </div>
        ) : (
          <div className="p-2">
            {tickets.map(ticket => (
              <div
                key={ticket.id}
                className={`p-3 mb-2 cursor-pointer rounded-lg transition-all ${
                  activeTicket?.id === ticket.id
                    ? 'bg-indigo-100 dark:bg-indigo-900 border-2 border-indigo-500'
                    : 'bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600'
                }`}
                onClick={() => selectTicket(ticket)}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <User size={18} className="text-indigo-600" />
                    <h3 className="font-semibold text-sm">{ticket.username}</h3>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(ticket.priority)}`}>
                    {ticket.priority || 'medium'}
                  </span>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 truncate mb-2">
                  {ticket.messages.length > 0
                    ? ticket.messages[ticket.messages.length - 1].text.substring(0, 60)
                    : 'No messages'}
                </p>
                <div className="flex items-center justify-between">
                  <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(ticket.status)}`}>
                    {ticket.status}
                  </span>
                  <span className="text-xs text-gray-500">{formatTime(ticket.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </aside>

      {/* Right Panel: Active Conversation */}
      <div className="flex-1 flex flex-col">
        {activeTicket ? (
          <>
            {/* Chat Header */}
            <header className="sticky top-0 z-50 bg-indigo-600 text-white p-4 flex items-center justify-between border-b border-indigo-700">
              <div className="flex items-center gap-3">
                <User size={20} />
                <div>
                  <h2 className="font-semibold">{activeTicket.username}</h2>
                  {activeTicket.chatId && (
                    <button
                      onClick={() => setShowChatId(!showChatId)}
                      className="flex items-center gap-1 text-xs text-indigo-200 hover:text-indigo-100 transition mt-0.5"
                      title="Show chat ID"
                    >
                      <Info size={12} />
                      {showChatId && (
                        <span className="text-xs">Chat #{activeTicket.chatId}</span>
                      )}
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateTicketStatus(activeTicket.id, 'resolved')}
                  className="flex items-center gap-1 bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-lg text-sm transition"
                >
                  <CheckCircle size={16} />
                  Resolve
                </button>
                <button
                  onClick={() => updateTicketStatus(activeTicket.id, 'open')}
                  className="flex items-center gap-1 bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded-lg text-sm transition"
                >
                  <Clock size={16} />
                  Reopen
                </button>
              </div>
            </header>

            {/* Chat Messages */}
            <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-gray-900">
              {activeTicket.messages.map((msg, index) => {
                // Show name if different sender than previous message
                const prevMsg = index > 0 ? activeTicket.messages[index - 1] : null;
                const showName = !prevMsg || 
                  prevMsg.sender !== msg.sender || 
                  prevMsg.senderId !== msg.senderId ||
                  (prevMsg.sender === 'agent' && msg.sender === 'agent' && prevMsg.senderId !== msg.senderId);
                
                // Get sender name
                let senderName = '';
                if (msg.sender === 'user') {
                  senderName = msg.senderName || activeTicket.username || 'Customer';
                } else if (msg.sender === 'agent') {
                  senderName = msg.senderName || 'Support Agent';
                } else if (msg.sender === 'bot') {
                  senderName = msg.senderName || 'Krux AI Assistant';
                }

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'agent' ? 'items-end' : 'items-start'} mb-1`}
                  >
                    {showName && (
                      <span className={`text-xs mb-1 px-2 ${
                        msg.sender === 'agent' 
                          ? 'text-gray-600 dark:text-gray-400' 
                          : 'text-gray-600 dark:text-gray-400'
                      }`}>
                        {senderName}
                      </span>
                    )}
                    <div
                      className={`max-w-[70%] px-4 py-2 rounded-lg text-sm shadow-sm ${
                        msg.sender === 'agent'
                          ? 'bg-indigo-600 text-white rounded-br-none'
                          : msg.sender === 'bot'
                          ? 'bg-yellow-100 dark:bg-yellow-900 text-gray-900 dark:text-white rounded-bl-none'
                          : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-none border border-gray-200 dark:border-gray-600'
                      }`}
                    >
                      <div className="whitespace-pre-line">{msg.text}</div>
                      <span className={`text-xs mt-1 block ${
                        msg.sender === 'agent' 
                          ? 'text-indigo-100' 
                          : msg.sender === 'bot'
                          ? 'opacity-70'
                          : 'opacity-70'
                      }`}>
                        {formatTime(msg.timestamp)}
                      </span>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Box */}
            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-gray-300 dark:border-gray-700 p-3 bg-white dark:bg-gray-800"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your reply..."
                className="flex-1 p-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-lg transition flex items-center gap-2"
              >
                <Send size={18} />
                Send
              </button>
            </form>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center flex-1 text-gray-500">
            <MessageCircle size={64} className="mb-4 opacity-50" />
            <p className="text-lg font-semibold mb-2">No ticket selected</p>
            <p className="text-sm">Select a ticket from the sidebar to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
}

