'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, ArrowLeft, Info } from 'lucide-react';
import { v4 as uuid } from 'uuid';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { getBotReply } from '@/lib/botLogic';
import Link from 'next/link';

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
  ticketId?: string | null; // Only set when ticket is created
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
  createdAt: number;
}

export default function CustomerChat() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isNewChat = searchParams.get('new') === 'true';
  const chatIdParam = searchParams.get('chatId');
  
  const userId = user?.id;
  const username = user?.name || 'Customer';
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatId, setChatId] = useState<string | null>(null);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [conversationState, setConversationState] = useState<string>('');
  const [showChatId, setShowChatId] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const previousMessagesLengthRef = useRef<number>(0);
  const chatIdRef = useRef<string | null>(null); // Use ref to avoid race conditions
  const ticketIdRef = useRef<string | null>(null); // Use ref to check ticket status without race conditions

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  // Initialize chat - Create new CHAT (not ticket) for new chats
  useEffect(() => {
    if (!userId) return;

    // If new chat requested, create a NEW chat immediately
    if (isNewChat) {
      // Check if we already created a chat for this session
      if (chatIdRef.current) {
        // Already initialized, don't create duplicate
        return;
      }
      
      const newChatId = 'CHAT_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      const welcomeMsg: Message = {
        id: uuid(),
        sender: 'bot',
        text: "👋 Hi! I'm Krux AI Assistant. How can I help you today?\n\nI can assist you with:\n• 📝 Loan Applications (Personal, Business, MSME)\n• 📄 Document Requirements\n• 📊 Application Status Check\n• 👨‍💼 Connecting with Support Agent\n\nWhat would you like to know?",
        timestamp: Date.now(),
        senderName: 'Krux AI Assistant'
      };
      
      // Update ref FIRST before creating chat to prevent race conditions
      chatIdRef.current = newChatId;
      
      // Create chat (not ticket) with welcome message
      const newChat: Chat = {
        id: newChatId,
        userId,
        username,
        messages: [welcomeMsg],
        ticketId: null, // No ticket yet
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      
      const chats: Chat[] = JSON.parse(localStorage.getItem(`chats_${userId}`) || '[]');
      
      // Double-check no duplicate exists
      const existing = chats.find(c => c.id === newChatId);
      const recentDuplicate = chats.find(
        c => c.userId === userId && 
        c.messages.length === 1 && 
        c.messages[0]?.text === welcomeMsg.text &&
        Date.now() - c.createdAt < 5000 // Created within last 5 seconds
      );
      
      if (!existing && !recentDuplicate) {
        chats.push(newChat);
        localStorage.setItem(`chats_${userId}`, JSON.stringify(chats));
      } else if (recentDuplicate) {
        // Use existing duplicate instead
        chatIdRef.current = recentDuplicate.id;
        setChatId(recentDuplicate.id);
        setTicketId(recentDuplicate.ticketId || null);
        ticketIdRef.current = recentDuplicate.ticketId || null; // Update ref
        setMessages(recentDuplicate.messages);
        previousMessagesLengthRef.current = recentDuplicate.messages.length;
        router.replace(`/customer-chat?chatId=${recentDuplicate.id}`, { scroll: false });
        return;
      }
      
      setChatId(newChatId);
      setTicketId(null);
      ticketIdRef.current = null; // Update ref
      setMessages([welcomeMsg]);
      previousMessagesLengthRef.current = 1;
      setConversationState('');
      
      // Clear URL parameter
      router.replace(`/customer-chat?chatId=${newChatId}`, { scroll: false });
      return;
    }

    // If specific chatId provided, load that chat
    if (chatIdParam) {
      // Don't reload if we already have this chat loaded
      if (chatIdRef.current === chatIdParam && messages.length > 0) {
        return;
      }
      
      const chats: Chat[] = JSON.parse(localStorage.getItem(`chats_${userId}`) || '[]');
      const chat = chats.find((c) => c.id === chatIdParam && c.userId === userId);
      if (chat) {
        setChatId(chat.id);
        chatIdRef.current = chat.id; // Update ref
        setTicketId(chat.ticketId || null);
        ticketIdRef.current = chat.ticketId || null; // Update ref
        setMessages(chat.messages.length > 0 ? chat.messages : []);
        previousMessagesLengthRef.current = chat.messages.length || 0;
        // Clear URL parameter after loading
        router.replace('/customer-chat', { scroll: false });
        return;
      }
    }

    // Default: Start fresh if no chat specified (will create on first message)
    // Only initialize if we don't already have messages
    if (messages.length === 0 && !chatIdRef.current) {
      const welcomeMsg: Message = {
        id: uuid(),
        sender: 'bot',
        text: "👋 Hi! I'm Krux AI Assistant. How can I help you today?\n\nI can assist you with:\n• 📝 Loan Applications (Personal, Business, MSME)\n• 📄 Document Requirements\n• 📊 Application Status Check\n• 👨‍💼 Connecting with Support Agent\n\nWhat would you like to know?",
        timestamp: Date.now(),
        senderName: 'Krux AI Assistant'
      };
      setMessages([welcomeMsg]);
      previousMessagesLengthRef.current = 1;
      setChatId(null);
      setTicketId(null);
      ticketIdRef.current = null; // Reset ref
      chatIdRef.current = null; // Reset ref
    }
  }, [userId, isNewChat, chatIdParam]); // Removed router from dependencies to prevent re-runs

  // Sync chatId ref with state
  useEffect(() => {
    chatIdRef.current = chatId;
  }, [chatId]);

  // Sync ticketId ref with state
  useEffect(() => {
    ticketIdRef.current = ticketId;
  }, [ticketId]);

  // Poll chats and tickets for live updates from agent - Only for existing chats with tickets
  useEffect(() => {
    if (!userId || !chatId) return; // Only poll if we have a chat
    
    const interval = setInterval(() => {
      const chats: Chat[] = JSON.parse(localStorage.getItem(`chats_${userId}`) || '[]');
      const chat = chats.find((c) => c.id === chatId);
      if (chat) {
        const previousLength = previousMessagesLengthRef.current;
        const newLength = chat.messages.length;
        
        // Only update if messages actually changed
        if (newLength !== previousLength && newLength > 0) {
          const wasAtBottom = isNearBottom();
          setMessages(chat.messages);
          previousMessagesLengthRef.current = newLength;
          
          // Update ticketId if it changed
          if (chat.ticketId !== ticketId) {
            setTicketId(chat.ticketId || null);
            ticketIdRef.current = chat.ticketId || null; // Update ref
          }
          
          // Only auto-scroll if user was already at bottom
          if (wasAtBottom) {
            setTimeout(() => {
              messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
          }
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [userId, chatId, ticketId]);

  // Check if user is near bottom of scroll container
  const isNearBottom = () => {
    if (!messagesContainerRef.current) return true;
    const container = messagesContainerRef.current;
    const threshold = 100; // pixels from bottom
    return container.scrollHeight - container.scrollTop - container.clientHeight < threshold;
  };

  // Auto scroll only when new messages are added (not on every update)
  useEffect(() => {
    const previousLength = previousMessagesLengthRef.current;
    const currentLength = messages.length;
    
    // Only scroll if a new message was added and user is at bottom
    if (currentLength > previousLength && isNearBottom()) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
    
    previousMessagesLengthRef.current = currentLength;
  }, [messages.length]);

  // Save or update chat - ALWAYS update existing chat if chatId exists
  const saveChat = (updatedMessages: Message[]) => {
    if (!userId) return null;
    
    const chats: Chat[] = JSON.parse(localStorage.getItem(`chats_${userId}`) || '[]');
    const currentChatId = chatIdRef.current; // Use ref ONLY (more reliable)
    
    // If we have a chatId, ALWAYS update that chat (don't create new one)
    if (currentChatId) {
      const chatIndex = chats.findIndex((c) => c.id === currentChatId && c.userId === userId);
      if (chatIndex !== -1) {
        // Update existing chat
        chats[chatIndex].messages = updatedMessages;
        chats[chatIndex].updatedAt = Date.now();
        // Preserve ticketId if it exists
        chats[chatIndex].ticketId = chats[chatIndex].ticketId || null;
        localStorage.setItem(`chats_${userId}`, JSON.stringify(chats));
        
        // If this chat has a ticket, also update the ticket messages
        if (chats[chatIndex].ticketId) {
          const tickets: Ticket[] = JSON.parse(localStorage.getItem('tickets') || '[]');
          const ticketIndex = tickets.findIndex(t => t.id === chats[chatIndex].ticketId);
          if (ticketIndex !== -1) {
            tickets[ticketIndex].messages = updatedMessages;
            localStorage.setItem('tickets', JSON.stringify(tickets));
          }
        }
        
        return currentChatId;
      }
    }
    
    // Only create new chat if we truly don't have one
    const id = 'CHAT_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    const newChat: Chat = { 
      id, 
      userId, 
      username, 
      messages: updatedMessages,
      ticketId: null, // No ticket yet
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    chats.push(newChat);
    setChatId(id);
    chatIdRef.current = id; // Update ref immediately
    localStorage.setItem(`chats_${userId}`, JSON.stringify(chats));
    return id;
  };

  // Create ticket when agent is requested
  const createTicket = (chatMessages: Message[]) => {
    if (!userId || !chatId) return null;
    
    // Don't create ticket if one already exists
    if (ticketId) {
      return ticketId;
    }
    
    const tickets: Ticket[] = JSON.parse(localStorage.getItem('tickets') || '[]');
    const chats: Chat[] = JSON.parse(localStorage.getItem(`chats_${userId}`) || '[]');
    
    // Create new ticket
    const newTicketId = 'TCKT_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    const newTicket: Ticket = {
      id: newTicketId,
      userId,
      username,
      chatId: chatId, // Link to chat
      messages: chatMessages,
      status: 'open',
      createdAt: Date.now(),
    };
    
    tickets.push(newTicket);
    localStorage.setItem('tickets', JSON.stringify(tickets));
    
    // Update chat to link it to ticket
    const chatIndex = chats.findIndex((c) => c.id === chatId);
    if (chatIndex !== -1) {
      chats[chatIndex].ticketId = newTicketId;
      chats[chatIndex].updatedAt = Date.now();
      localStorage.setItem(`chats_${userId}`, JSON.stringify(chats));
    }
    
    setTicketId(newTicketId);
    ticketIdRef.current = newTicketId; // Update ref immediately
    return newTicketId;
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !userId) return;

    const newMsg: Message = { 
      id: uuid(), 
      sender: 'user', 
      text: input, 
      timestamp: Date.now(),
      senderId: userId,
      senderName: username
    };
    const updated = [...messages, newMsg];
    setMessages(updated);
    // Don't save here - wait for bot response and save once with both messages
    setInput('');
    simulateBotResponse(input, updated);
  };

  const simulateBotResponse = (userText: string, updated: Message[]) => {
    // If ticket exists, don't send bot responses - only customer and agent messages
    if (ticketId || ticketIdRef.current) {
      // Just save the user message without bot response
      saveChat(updated);
      setIsTyping(false);
      return;
    }

    setIsTyping(true);

    setTimeout(() => {
      const botResponse = getBotReply(userText, conversationState);
      
      let reply = botResponse.reply;
      
      // Update conversation state if needed
      if (botResponse.nextStep) {
        setConversationState(botResponse.nextStep);
      } else if (!botResponse.shouldCreateTicket) {
        // Reset state if not waiting for input
        setConversationState('');
      }

      // Create bot message
      const botMsg: Message = { 
        id: uuid(), 
        sender: 'bot', 
        text: reply, 
        timestamp: Date.now(),
        senderName: 'Krux AI Assistant'
      };
      const newUpdated = [...updated, botMsg];
      setMessages(newUpdated);
      
      // Save chat (not ticket) with all messages (user + bot)
      const savedChatId = saveChat(newUpdated);
      
      // Automatically create ticket if agent escalation requested
      if (botResponse.shouldCreateTicket && savedChatId && !ticketId) {
        createTicket(newUpdated);
      }
      
      setIsTyping(false);
    }, 1000);
  };

  // Show loading or nothing while user is being fetched
  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <header className="sticky top-0 z-50 bg-indigo-600 text-white py-4 px-6 shadow-lg">
        <div className="flex items-center gap-4">
          <Link
            href="/customer-dashboard"
            className="flex items-center gap-2 hover:bg-indigo-700 p-2 rounded-lg transition"
          >
            <ArrowLeft size={20} />
          </Link>
          <div className="flex-1 text-center">
            <h1 className="font-semibold text-lg">💬 Krux Customer Chat</h1>
            {chatId && (
              <button
                onClick={() => setShowChatId(!showChatId)}
                className="flex items-center justify-center gap-1 mx-auto mt-1 text-xs text-indigo-200 hover:text-indigo-100 transition"
                title="Show chat ID"
              >
                <Info size={14} />
                {showChatId && (
                  <span className="text-xs">Chat #{chatId}</span>
                )}
              </button>
            )}
          </div>
          <div className="w-10"></div> {/* Spacer for centering */}
        </div>
      </header>

      <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-4 space-y-3">
          <AnimatePresence>
            {messages.map((msg, index) => {
              // Show name if different sender than previous message
              const prevMsg = index > 0 ? messages[index - 1] : null;
              const showName = !prevMsg || 
                prevMsg.sender !== msg.sender || 
                prevMsg.senderId !== msg.senderId ||
                (prevMsg.sender === 'agent' && msg.sender === 'agent' && prevMsg.senderId !== msg.senderId);
              
              // Get sender name
              let senderName = '';
              if (msg.sender === 'user') {
                senderName = msg.senderName || username || 'You';
              } else if (msg.sender === 'agent') {
                senderName = msg.senderName || 'Support Agent';
              } else if (msg.sender === 'bot') {
                senderName = msg.senderName || 'Krux AI Assistant';
              }

              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} mb-1`}
                >
                  {showName && (
                    <span className={`text-xs mb-1 px-2 ${
                      msg.sender === 'user' 
                        ? 'text-gray-600 dark:text-gray-400' 
                        : 'text-gray-600 dark:text-gray-400'
                    }`}>
                      {senderName}
                    </span>
                  )}
                  <div
                    className={`px-3 py-2 rounded-xl text-sm shadow ${
                      msg.sender === 'user'
                        ? 'bg-indigo-600 text-white rounded-br-none'
                        : msg.sender === 'agent'
                        ? 'bg-green-600 text-white rounded-bl-none'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-none'
                    }`}
                  >
                    <div className="whitespace-pre-line">{msg.text}</div>
                    <span className={`text-xs mt-1 block ${
                      msg.sender === 'user' 
                        ? 'text-indigo-100' 
                        : msg.sender === 'agent'
                        ? 'text-green-100'
                        : 'opacity-70'
                    }`}>
                      {new Date(msg.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

        {isTyping && (
          <div className="flex items-center gap-2 text-gray-500">
            <Bot size={18} /> Bot is typing...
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
