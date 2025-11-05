"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, MessageSquare, LogOut } from "lucide-react";
import { motion } from "framer-motion";
import { ReactNode } from "react";

export default function AgentLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const links = [
    { name: "Tickets", href: "/agent-dashboard", icon: <MessageSquare size={18} /> },
    { name: "Analytics", href: "/agent-dashboard/analytics", icon: <BarChart3 size={18} /> },
  ];

  const handleLogout = () => {
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-900 transition-colors duration-500">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col shadow-md">
        {/* Header */}
        <div className="p-5 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-extrabold bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
            KRUX Support
          </h2>
          <p className="text-xs text-gray-400 mt-1">Agent Dashboard</p>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 mt-6 space-y-1 px-3">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <motion.div
                key={link.name}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                <Link
                  href={link.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
                    active
                      ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md"
                      : "text-gray-700 dark:text-gray-300 hover:bg-indigo-50 dark:hover:bg-indigo-700 hover:text-indigo-600 dark:hover:text-white"
                  }`}
                >
                  {link.icon}
                  <span>{link.name}</span>
                </Link>
              </motion.div>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-5 border-t border-gray-200 dark:border-gray-700">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-red-100 dark:hover:bg-red-600 transition text-gray-700 dark:text-gray-200 hover:text-red-600 dark:hover:text-white"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </motion.button>

          <div className="text-center mt-4 text-xs text-gray-400">
            © 2025 Krux Finance
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-y-auto">{children}</main>
    </div>
  );
}
