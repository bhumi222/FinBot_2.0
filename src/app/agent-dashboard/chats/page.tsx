"use client";

import { useEffect, useState } from "react";
import { Send, MessageCircle, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ChatsPage() {
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [input, setInput] = useState("");

  // Load chat data from localStorage (shared with customer chatbot)
  useEffect(() => {
    const stored = localStorage.getItem("chat_sessions");
    if (stored) setChats(JSON.parse(stored));
  }, []);

  // Save updates back to localStorage
  const updateStorage = (updated: Ticket[]) => {
  setChats(updated);
  localStorage.setItem("chat_sessions", JSON.stringify(updated));
};

  // Handle sending reply
  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || !activeChat) return;

    const newMsg = {
      sender: "agent",
      text: input.trim(),
      timestamp: Date.now(),
    };

    const updatedChats = chats.map((c) =>
      c.userId === activeChat.userId
        ? { ...c, messages: [...c.messages, newMsg] }
        : c
    );

    updateStorage(updatedChats);
    setActiveChat({
      ...activeChat,
      messages: [...activeChat.messages, newMsg],
    });
    setInput("");
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Chat Sidebar */}
      <aside className="w-1/3 border-r border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-y-auto">
        <h2 className="p-4 font-bold text-lg border-b border-gray-200 dark:border-gray-700">
          💬 Customer Chats
        </h2>
        {chats.length === 0 ? (
          <p className="text-center text-gray-500 mt-6">No active chats</p>
        ) : (
          chats.map((chat, i) => (
            <div
              key={i}
              onClick={() => setActiveChat(chat)}
              className={`p-4 cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900 transition ${
                activeChat?.userId === chat.userId
                  ? "bg-indigo-50 dark:bg-indigo-800"
                  : ""
              }`}
            >
              <div className="flex items-center gap-3">
                <User className="text-indigo-600" size={20} />
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100">
                    {chat.username || "Customer"}
                  </h3>
                  <p className="text-xs text-gray-500 truncate w-48">
                    {chat.messages[chat.messages.length - 1]?.text ||
                      "No messages yet"}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </aside>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {activeChat ? (
          <>
            <header className="bg-indigo-600 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle size={20} />
                <h2 className="font-semibold">
                  {activeChat.username || "Customer"}
                </h2>
              </div>
              <span className="text-sm">
                {new Date(
                  activeChat.messages[activeChat.messages.length - 1]?.timestamp ||
                    Date.now()
                ).toLocaleTimeString()}
              </span>
            </header>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white dark:bg-gray-800">
              <AnimatePresence>
                {activeChat.messages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`flex ${
                      msg.sender === "agent"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    <div
                      className={`px-3 py-2 rounded-lg text-sm shadow-sm ${
                        msg.sender === "agent"
                          ? "bg-indigo-600 text-white rounded-br-none"
                          : msg.sender === "bot"
                          ? "bg-yellow-200 dark:bg-yellow-700 text-gray-900 dark:text-white rounded-bl-none"
                          : "bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-none"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Input */}
            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-gray-200 dark:border-gray-700 p-3 bg-gray-50 dark:bg-gray-900"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your reply..."
                className="flex-1 bg-transparent outline-none p-2 rounded-md border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-indigo-500 dark:bg-gray-800 dark:text-white"
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-md transition"
              >
                <Send size={18} />
              </button>
            </form>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center flex-1 text-gray-500">
            <MessageCircle size={40} className="mb-3" />
            <p>Select a customer chat to view conversation</p>
          </div>
        )}
      </div>
    </div>
  );
}
