'use client';
import { useEffect, useState } from 'react';
import { Send, CheckCircle, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AgentChat() {
  const [chats, setChats] = useState<any[]>([]);
  const [selectedChat, setSelectedChat] = useState<any | null>(null);
  const [message, setMessage] = useState('');

  // Fetch chats from LocalStorage
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('chats') || '[]');
    setChats(stored);
  }, []);

  // Update chats in localStorage whenever changed
  useEffect(() => {
    localStorage.setItem('chats', JSON.stringify(chats));
  }, [chats]);

  // Handle agent reply
  const handleSend = () => {
    if (!message.trim() || !selectedChat) return;

    const newMsg = {
      sender: 'agent',
      text: message.trim(),
      timestamp: new Date().toISOString(),
    };

    const updatedChats = chats.map(chat =>
      chat.id === selectedChat.id
        ? { ...chat, messages: [...chat.messages, newMsg], status: 'resolved' }
        : chat
    );

    setChats(updatedChats);
    setSelectedChat({ ...selectedChat, messages: [...selectedChat.messages, newMsg] });
    setMessage('');
  };

  // Update chat status manually
  const updateStatus = (chatId: string, newStatus: string) => {
    const updated = chats.map(c =>
      c.id === chatId ? { ...c, status: newStatus } : c
    );
    setChats(updated);
    if (selectedChat?.id === chatId) {
      setSelectedChat({ ...selectedChat, status: newStatus });
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors">
      {/* Sidebar: Chat List */}
      <div className="w-1/3 border-r border-gray-300 dark:border-gray-700 p-4 space-y-3 overflow-y-auto">
        <h2 className="text-lg font-semibold mb-4 text-indigo-600 dark:text-indigo-400">
          Customer Chats
        </h2>
        {chats.length === 0 ? (
          <p className="text-gray-500">No chats available.</p>
        ) : (
          chats.map(chat => (
            <motion.div
              key={chat.id}
              whileHover={{ scale: 1.02 }}
              onClick={() => setSelectedChat(chat)}
              className={`p-3 rounded-xl cursor-pointer shadow-md ${
                selectedChat?.id === chat.id
                  ? 'bg-indigo-100 dark:bg-indigo-800'
                  : 'bg-white dark:bg-gray-800'
              }`}
            >
              <div className="flex justify-between items-center">
                <p className="font-semibold">{chat.customer}</p>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    chat.status === 'resolved'
                      ? 'bg-green-200 text-green-800'
                      : chat.status === 'pending'
                      ? 'bg-yellow-200 text-yellow-800'
                      : 'bg-red-200 text-red-800'
                  }`}
                >
                  {chat.status}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {chat.messages[chat.messages.length - 1]?.text.slice(0, 30)}...
              </p>
            </motion.div>
          ))
        )}
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col p-4">
        {selectedChat ? (
          <>
            {/* Chat Header */}
            <div className="flex justify-between items-center border-b border-gray-300 dark:border-gray-700 pb-2 mb-4">
              <h2 className="text-lg font-semibold text-indigo-600 dark:text-indigo-400">
                {selectedChat.customer}
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => updateStatus(selectedChat.id, 'resolved')}
                  className="flex items-center gap-1 bg-green-500 text-white px-3 py-1 rounded-lg text-sm"
                >
                  <CheckCircle size={16} /> Resolve
                </button>
                <button
                  onClick={() => updateStatus(selectedChat.id, 'escalated')}
                  className="flex items-center gap-1 bg-red-500 text-white px-3 py-1 rounded-lg text-sm"
                >
                  <AlertTriangle size={16} /> Escalate
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto space-y-3">
              {selectedChat.messages.map((msg: any, index: number) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`max-w-xs p-3 rounded-2xl text-sm ${
                    msg.sender === 'agent'
                      ? 'bg-indigo-600 text-white self-end ml-auto'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-100'
                  }`}
                >
                  {msg.text}
                </motion.div>
              ))}
            </div>

            {/* Input Box */}
            <div className="mt-4 flex items-center gap-3">
              <input
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Type your reply..."
                className="flex-1 p-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 outline-none"
              />
              <button
                onClick={handleSend}
                className="bg-indigo-600 text-white p-3 rounded-xl hover:bg-indigo-700"
              >
                <Send size={18} />
              </button>
            </div>
          </>
        ) : (
          <div className="flex justify-center items-center h-full text-gray-500">
            Select a chat to start messaging
          </div>
        )}
      </div>
    </div>
  );
}
