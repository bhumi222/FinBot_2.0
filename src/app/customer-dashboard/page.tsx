'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { MessageCircle, Clock, CheckCircle, AlertCircle, Send, Filter } from 'lucide-react';
import Link from 'next/link';

interface Message {
  id: string;
  sender: 'user' | 'agent' | 'bot';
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
  chatId: string;
  messages: Message[];
  status: 'open' | 'in_progress' | 'resolved';
  priority?: 'low' | 'medium' | 'high';
  createdAt: number;
}

export default function CustomerDashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [chats, setChats] = useState<Chat[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [showOnlyTickets, setShowOnlyTickets] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (user.role !== 'customer') {
      router.push('/support-dashboard');
      return;
    }
  }, [user, router]);

  // Load chats and tickets for current user
  useEffect(() => {
    if (!user?.id) return;

    const loadData = () => {
      // Load chats
      const savedChats: Chat[] = JSON.parse(localStorage.getItem(`chats_${user.id}`) || '[]');
      // Filter chats for current user and sort by updated time (newest first)
      const userChats = savedChats.filter(c => c.userId === user.id)
        .sort((a, b) => b.updatedAt - a.updatedAt);
      setChats(userChats);

      // Load tickets
      const savedTickets: Ticket[] = JSON.parse(localStorage.getItem('tickets') || '[]');
      setTickets(savedTickets);
    };

    loadData();

    // Refresh data every 2 seconds for real-time updates
    const interval = setInterval(loadData, 2000);
    return () => clearInterval(interval);
  }, [user?.id]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      default:
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved':
        return <CheckCircle size={18} className="text-green-600" />;
      case 'in_progress':
        return <Clock size={18} className="text-blue-600" />;
      default:
        return <AlertCircle size={18} className="text-yellow-600" />;
    }
  };

  // Get ticket status for a chat
  const getChatTicketStatus = (chat: Chat): Ticket | null => {
    if (!chat.ticketId) return null;
    return tickets.find(t => t.id === chat.ticketId) || null;
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-IN', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getLastMessage = (chat: Chat) => {
    if (chat.messages.length === 0) return 'No messages yet';
    const lastMsg = chat.messages[chat.messages.length - 1];
    return lastMsg.text.substring(0, 80) + (lastMsg.text.length > 80 ? '...' : '');
  };

  if (!user || user.role !== 'customer') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-indigo-600 text-white py-4 px-6 shadow-lg">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">KRUX Finance</h1>
            <p className="text-indigo-200 text-sm">Welcome, {user.name}</p>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/customer-chat?new=true"
              className="bg-indigo-700 hover:bg-indigo-800 px-4 py-2 rounded-lg transition flex items-center gap-2"
            >
              <MessageCircle size={18} />
              New Chat
            </Link>
            <button
              onClick={logout}
              className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold mb-2">My Chats</h2>
          <p className="text-gray-600 dark:text-gray-400">
            View all your conversations. Chats with tickets are marked with their status.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Total Chats</p>
                <p className="text-3xl font-bold mt-2">{chats.length}</p>
              </div>
              <MessageCircle size={32} className="text-indigo-600" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">With Tickets</p>
                <p className="text-3xl font-bold mt-2">
                  {chats.filter(c => c.ticketId).length}
                </p>
              </div>
              <AlertCircle size={32} className="text-orange-600" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Open Tickets</p>
                <p className="text-3xl font-bold mt-2">
                  {chats.filter(c => {
                    const ticket = getChatTicketStatus(c);
                    return ticket && ticket.status === 'open';
                  }).length}
                </p>
              </div>
              <AlertCircle size={32} className="text-yellow-600" />
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Resolved</p>
                <p className="text-3xl font-bold mt-2">
                  {chats.filter(c => {
                    const ticket = getChatTicketStatus(c);
                    return ticket && ticket.status === 'resolved';
                  }).length}
                </p>
              </div>
              <CheckCircle size={32} className="text-green-600" />
            </div>
          </div>
        </div>

        {/* Filter Button */}
        <div className="mb-6 flex justify-end">
          <button
            onClick={() => setShowOnlyTickets(!showOnlyTickets)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
              showOnlyTickets
                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            <Filter size={18} />
            {showOnlyTickets ? 'Show All Chats' : 'Show Only Tickets'}
          </button>
        </div>

        {/* Chats List */}
        {(() => {
          // Filter chats based on showOnlyTickets
          const filteredChats = showOnlyTickets 
            ? chats.filter(chat => chat.ticketId) 
            : chats;

          if (filteredChats.length === 0) {
            return (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-12 text-center">
                <MessageCircle size={64} className="mx-auto mb-4 text-gray-400" />
                <h3 className="text-xl font-semibold mb-2">
                  {showOnlyTickets ? 'No chats with tickets' : 'No chats yet'}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {showOnlyTickets 
                    ? 'You don\'t have any chats with tickets yet. Request an agent in a chat to create a ticket.'
                    : 'Start a conversation to create your first chat'}
                </p>
                {!showOnlyTickets && (
                  <Link
                    href="/customer-chat?new=true"
                    className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg transition"
                  >
                    <Send size={18} />
                    New Chat
                  </Link>
                )}
              </div>
            );
          }

          return (
            <div className="space-y-4">
              {filteredChats.map(chat => {
              const ticket = getChatTicketStatus(chat);
              return (
                <div
                  key={chat.id}
                  className="bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-lg transition p-6"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        {ticket ? getStatusIcon(ticket.status) : <MessageCircle size={18} className="text-gray-400" />}
                        <div>
                          <h3 className="font-semibold text-lg">
                            Chat #{chat.id}
                            {ticket && (
                              <span className="ml-2 text-sm font-normal text-gray-500">
                                (Ticket #{ticket.id})
                              </span>
                            )}
                          </h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {ticket ? `Ticket created ${formatDate(ticket.createdAt)}` : `Created ${formatDate(chat.createdAt)}`}
                          </p>
                        </div>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 mb-4">
                        {getLastMessage(chat)}
                      </p>
                      <div className="flex items-center gap-4">
                        {ticket ? (
                          <>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(ticket.status)}`}>
                              {ticket.status.replace('_', ' ').toUpperCase()}
                            </span>
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              📋 Has Ticket
                            </span>
                          </>
                        ) : (
                          <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400">
                            💬 Chat Only
                          </span>
                        )}
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {chat.messages.length} message{chat.messages.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                    <Link
                      href={`/customer-chat?chatId=${chat.id}`}
                      className="ml-4 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition flex items-center gap-2"
                    >
                      <MessageCircle size={18} />
                      View Chat
                    </Link>
                  </div>
                </div>
              );
              })}
            </div>
          );
        })()}
      </main>
    </div>
  );
}

