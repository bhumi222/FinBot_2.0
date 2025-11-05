'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MessageCircle, Send } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function CustomerChat() {
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.id;
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [showConnect, setShowConnect] = useState(false);

  // Predefined card options for the customer
  const quickOptions = [
    { label: '🧾 Check my order', value: 'check_order' },
    { label: '💳 Refund / Payment issue', value: 'payment_issue' },
    { label: '📦 Track my delivery', value: 'track_delivery' },
    { label: '👨‍💼 Talk to Agent', value: 'talk_to_agent' },
  ];

  // Load any existing chat from localStorage - USER SPECIFIC
  useEffect(() => {
    if (!userId) return; // Wait for user to be loaded
    
    const storageKey = `customer_chat_${userId}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) setMessages(JSON.parse(saved));
  }, [userId]);

  const saveChat = (updated: any[]) => {
    if (!userId) return; // Don't save if no user
    
    setMessages(updated);
    const storageKey = `customer_chat_${userId}`;
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  // Send a text message (manual typing)
  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const newMessages = [...messages, { sender: 'user', text: input }];
    saveChat(newMessages);
    botResponse(input);
    setInput('');
  };

  // Handle card option clicks
  const handleOption = (option: string) => {
    const newMessages = [...messages, { sender: 'user', text: option }];
    saveChat(newMessages);
    botResponse(option);
  };

  // Simulated bot logic
  const botResponse = (userInput: string) => {
    let botMsg = '';

    switch (userInput.toLowerCase()) {
      case 'check_order':
        botMsg = 'Sure! Please provide your order ID.';
        break;
      case 'payment_issue':
        botMsg = 'I can help with that. What seems to be the problem?';
        break;
      case 'track_delivery':
        botMsg = 'Please share your tracking number.';
        break;
      case 'talk_to_agent':
        botMsg = 'Connecting you to an agent...';
        setShowConnect(true);
        break;
      default:
        botMsg = "I'm sorry, I didn’t understand that. Try choosing an option below!";
    }

    const newMessages = [...messages, { sender: 'bot', text: botMsg }];
    saveChat(newMessages);
  };

  // Save ticket + redirect to agent dashboard
  const handleConnectToAgent = () => {
    if (!userId) return; // Don't proceed if no user
    
    const ticket = {
      userId: userId, // Use actual user ID
      username: user?.name || 'Customer',
      messages,
    };

    const existing = JSON.parse(localStorage.getItem('chat_sessions') || '[]');
    existing.push(ticket);
    localStorage.setItem('chat_sessions', JSON.stringify(existing));

    router.push('/agent-dashboard');
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-indigo-600 text-white p-4 flex items-center gap-2">
        <MessageCircle size={22} />
        <h1 className="font-semibold text-lg">Customer Chat Assistant</h1>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`px-3 py-2 rounded-lg text-sm shadow-sm ${
                msg.sender === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-none'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-none'
              }`}
            >
              {msg.text}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Options */}
      <div className="flex flex-wrap gap-2 p-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        {quickOptions.map((opt, idx) => (
          <Button
            key={idx}
            variant="outline"
            className="text-sm"
            onClick={() => handleOption(opt.value)}
          >
            {opt.label}
          </Button>
        ))}
      </div>

      {/* Input + Send */}
      <form onSubmit={handleSend} className="flex gap-2 p-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
        />
        <Button type="submit">
          <Send size={18} />
        </Button>
      </form>

      {/* Connect to Agent Button */}
      {showConnect && (
        <div className="p-3 text-center border-t border-gray-200 bg-white dark:bg-gray-800">
          <Button onClick={handleConnectToAgent} className="bg-green-600 hover:bg-green-700">
            🔗 Connect to Agent
          </Button>
        </div>
      )}
    </div>
  );
}
