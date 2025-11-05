'use client';

import Link from "next/link";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-white transition-colors duration-300">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.15),transparent_70%)] dark:bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.25),transparent_70%)]"></div>

      {/* Header */}
      <div className="relative text-center mb-12">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
        >
          KRUX Finance Chatbot
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-gray-600 dark:text-gray-400 text-sm md:text-base mt-3"
        >
          Smart dual chatbot system for customers and support agents
        </motion.p>
      </div>

      {/* Cards */}
      <div className="relative z-10 flex flex-wrap justify-center gap-6 px-4 max-w-3xl">
        {[
          { href: "/login?role=customer", label: "Customer Chat", color: "from-green-500 to-emerald-500" },
          { href: "/login?role=agent", label: "Agent Dashboard", color: "from-pink-500 to-rose-500" },
        ].map((item, i) => (
          <motion.div
            key={i}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 200, damping: 12 }}
            className="w-72"
          >
            <Link
              href={item.href}
              className={`block rounded-2xl bg-gradient-to-br ${item.color} p-[1px] shadow-lg hover:shadow-2xl transition-all duration-300`}
            >
              <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 h-full flex flex-col justify-center text-center hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-300">
                <h2 className="text-lg font-semibold mb-1">{item.label}</h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm">
                  Access the {item.label.toLowerCase()}
                </p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Footer */}
      <footer className="absolute bottom-6 text-xs text-gray-500 dark:text-gray-400">
        © {new Date().getFullYear()} KRUX Finance. All rights reserved.
      </footer>
    </main>
  );
}
