'use client';
import { createContext, useContext, useEffect, useState } from 'react';

// 🧠 Create Context
const ChatContext = createContext(null);

// 💬 Chat Provider Component
export function ChatProvider({ children }) {
  const [messages, setMessages] = useState([]);
  const [currentStep, setCurrentStep] = useState('intro');
  const [redirectToAgent, setRedirectToAgent] = useState(false);

  // 🧠 Load saved chat from LocalStorage
  useEffect(() => {
    const savedData = localStorage.getItem('kruxChat');
    if (savedData) {
      const parsed = JSON.parse(savedData);
      setMessages(parsed.messages || []);
      setCurrentStep(parsed.currentStep || 'intro');
      setRedirectToAgent(parsed.redirectToAgent || false);
    } else {
      // Default intro message
      const introMsg = {
        sender: 'bot',
        text: '👋 Hi! I’m Krux AI Assistant. How can I help you today?',
      };
      setMessages([introMsg]);
    }
  }, []);

  // 💾 Save chat to LocalStorage whenever something changes
  useEffect(() => {
    const data = { messages, currentStep, redirectToAgent };
    localStorage.setItem('kruxChat', JSON.stringify(data));
  }, [messages, currentStep, redirectToAgent]);

  // 🗨️ Add new message
  const sendMessage = (text, sender = 'user') => {
    const newMessage = { sender, text };
    setMessages((prev) => [...prev, newMessage]);

    if (sender === 'user') {
      handleBotReply(text);
    }
  };

  // 🤖 Bot reply logic
  const handleBotReply = (userText) => {
    const reply = getBotReply(userText);

    setTimeout(() => {
      setMessages((prev) => [...prev, { sender: 'bot', text: reply.text }]);
      if (reply.nextStep) setCurrentStep(reply.nextStep);
      if (reply.redirectToAgent) setRedirectToAgent(true);
    }, 800);
  };

  // 💬 Simple conversation flow logic
  const getBotReply = (userText) => {
    userText = userText.toLowerCase();

    if (userText.includes('apply')) {
      return { text: 'Sure! Which position are you applying for?', nextStep: 'apply' };
    }

    if (userText.includes('help') || userText.includes('doubt')) {
      return { text: 'No worries! I’ll connect you to a support agent.', redirectToAgent: true };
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
export const useChat = () => useContext(ChatContext);
