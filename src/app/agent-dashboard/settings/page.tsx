'use client';
import React from 'react';

export default function AgentSettingsPage() {
  return (
    <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">
          ⚙️ Settings
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Manage your agent preferences, notification settings, and profile information here.
        </p>

        <div className="mt-6 bg-white dark:bg-gray-800 p-6 rounded-lg shadow text-gray-600 dark:text-gray-400">
          Settings options will be available soon...
        </div>
      </div>
    </div>
  );
}
