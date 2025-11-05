// lib/localStorageUtils.ts
export const getAgentStats = () => {
  const saved = localStorage.getItem('agentStats');
  if (saved) return JSON.parse(saved);
  return { avgResponseTime: 3.2, ticketsResolved: 45, chatsToday: 62 };
};

export const updateAgentStats = (newData: Partial<{ avgResponseTime: number; ticketsResolved: number; chatsToday: number }>) => {
  const current = getAgentStats();
  const updated = { ...current, ...newData };
  localStorage.setItem('agentStats', JSON.stringify(updated));
  return updated;
};

// Example use: updateAgentStats({ ticketsResolved: current + 1 })
