'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function AgentDashboard() {
  const [mounted, setMounted] = useState(false);

  // Ensure hydration consistency
  useEffect(() => {
    setMounted(true);
  }, []);

  const mockTickets = [
    { id: '1', customerName: 'Aarav Sharma', status: 'open' },
    { id: '2', customerName: 'Bhumi Patel', status: 'in_progress' },
  ];

  if (!mounted) {
    // Prevent hydration mismatch by returning static shell on server
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-950 transition-colors duration-300 py-10 px-6">
        <div className="max-w-3xl mx-auto bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6 transition-colors duration-300">
          <h1 className="text-2xl font-semibold mb-6 text-gray-900 dark:text-gray-100">
            🎧 Support Dashboard
          </h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 transition-colors duration-300 py-10 px-6">
      <div className="max-w-3xl mx-auto bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6 transition-colors duration-300">
        <h1 className="text-2xl font-semibold mb-6 text-gray-900 dark:text-gray-100">
          🎧 Support Dashboard
        </h1>

        <ul className="space-y-4">
          {mockTickets.map((ticket) => (
            <li
              key={ticket.id}
              className="border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 
                         p-4 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 
                         transition-colors duration-200"
            >
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="font-medium text-lg text-gray-900 dark:text-gray-100">
                    {ticket.customerName}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Status: {ticket.status}
                  </p>
                </div>

                <Link
                  href={`/agent/ticket/${ticket.id}`}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md transition"
                >
                  Open Chat
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
