'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useAuth } from './AuthContext';

interface Message {
  sender: 'user' | 'bot' | 'agent';
  text: string;
}

interface ChatContextType {
  messages: Message[];
  sendMessage: (text: string, sender?: 'user' | 'bot' | 'agent') => void;
  redirectToAgent: boolean;
  currentStep: string;
}

// 🧠 Create Context
const ChatContext = createContext<ChatContextType | null>(null);

// 💬 Chat Provider Component
export function ChatProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentStep, setCurrentStep] = useState('intro');
  const [redirectToAgent, setRedirectToAgent] = useState(false);

  // 🧠 Load saved chat from LocalStorage - USER SPECIFIC
  useEffect(() => {
    if (!user?.id) {
      // Reset state when user logs out
      setMessages([]);
      setCurrentStep('intro');
      setRedirectToAgent(false);
      return;
    }

    const storageKey = `kruxChat_${user.id}`;
    const savedData = localStorage.getItem(storageKey);
    if (savedData) {
      const parsed = JSON.parse(savedData);
      setMessages(parsed.messages || []);
      setCurrentStep(parsed.currentStep || 'intro');
      setRedirectToAgent(parsed.redirectToAgent || false);
    } else {
      // Default intro message
      const introMsg: Message = {
        sender: 'bot',
        text: "👋 Hi! I'm Krux AI Assistant. How can I help you today?",
      };
      setMessages([introMsg]);
      setCurrentStep('intro');
      setRedirectToAgent(false);
    }
  }, [user?.id]); // Reload when user changes

  // 💾 Save chat to LocalStorage whenever something changes - USER SPECIFIC
  useEffect(() => {
    if (!user?.id) return; // Don't save if no user
    
    const storageKey = `kruxChat_${user.id}`;
    const data = { messages, currentStep, redirectToAgent };
    localStorage.setItem(storageKey, JSON.stringify(data));
  }, [messages, currentStep, redirectToAgent, user?.id]);

  // 🗨️ Add new message
  const sendMessage = (text: string, sender: 'user' | 'bot' | 'agent' = 'user') => {
    const newMessage: Message = { sender, text };
    setMessages((prev) => [...prev, newMessage]);

    if (sender === 'user') {
      handleBotReply(text);
    }
  };

  // 🤖 Bot reply logic
  const handleBotReply = (userText: string) => {
    const reply = getBotReply(userText);

    setTimeout(() => {
      const botMessage: Message = { sender: 'bot', text: reply.text };
      setMessages((prev) => [...prev, botMessage]);
      if (reply.nextStep) setCurrentStep(reply.nextStep);
      if (reply.redirectToAgent) setRedirectToAgent(true);
    }, 800);
  };

  // 💬 Simple conversation flow logic
  const getBotReply = (userText: string): { text: string; nextStep?: string; redirectToAgent?: boolean } => {
    userText = userText.toLowerCase();

    if (userText.includes('apply')) {
      return { text: 'Sure! Which position are you applying for?', nextStep: 'apply' };
    }

    if (userText.includes('help') || userText.includes('doubt')) {
      return { text: "No worries! I'll connect you to a support agent.", redirectToAgent: true };
    }

    return { text: "I'm here to assist! Can you please clarify?" };
  };

  return (
    <ChatContext.Provider
      value={{
        messages,
        sendMessage,
        redirectToAgent,
        currentStep,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

// 🧩 Custom Hook
export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within ChatProvider');
  }
  return context;
};
