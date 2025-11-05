"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast, Toaster } from "react-hot-toast";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { mockUsers } from "@/data/mockUsers";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const searchParams = useSearchParams();

  // Read ?role=agent or ?role=customer
  const roleParam = searchParams.get("role");
  const isAgentLogin = roleParam === "agent";
  const role = isAgentLogin ? "agent" : "customer";

  // Filter users dynamically based on role
  const users = mockUsers.filter((u) => u.role === role);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    if (!username || !password) {
      toast.error("Please fill all fields");
      return;
    }

    const foundUser = users.find(
      (u) => u.id.toLowerCase() === username.toLowerCase()
    );

    if (foundUser && password === "1234") {
      // Use AuthContext login method - mockUsers.id matches DUMMY_USERS.identifier
      // For customers: id is phone (e.g., '+919876543210')
      // For agents: id is username (e.g., 'amit.kumar')
      const loginSuccess = login(foundUser.id);
      if (loginSuccess) {
        toast.success(`Welcome ${foundUser.name}!`);
        setLoading(true);
        setTimeout(() => {
          if (foundUser.role === "agent") {
            router.push(`/support-dashboard`);
          } else {
            router.push(`/customer-dashboard`);
          }
        }, 700);
      } else {
        toast.error("Login failed");
      }
    } else {
      toast.error("Invalid credentials");
    }
  };

  const handleCardClick = (user: any) => {
    // Use AuthContext login method
    const loginSuccess = login(user.id);
    if (loginSuccess) {
      toast.success(`Logged in as ${user.name}`);
      setTimeout(() => {
        if (user.role === "agent") {
          router.push(`/support-dashboard`);
        } else {
          router.push(`/customer-dashboard`);
        }
      }, 700);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white transition-colors duration-300">
      <Toaster position="top-right" />

      {/* Back Button */}
      <div className="absolute top-4 left-4">
        <Link
          href="/"
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition shadow-sm"
        >
          <ArrowLeft size={20} />
          <span>Back</span>
        </Link>
      </div>

      <div className="bg-white dark:bg-gray-900 shadow-lg rounded-2xl p-8 w-full max-w-md text-center">
        <h2 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mb-6">
          {isAgentLogin ? "Agent Login" : "Customer Login"}
        </h2>

        <form onSubmit={handleLogin} className="space-y-4 mb-6">
          <input
            type="text"
            placeholder={
              isAgentLogin
                ? "Enter username (e.g. amit.kumar)"
                : "Enter phone number (e.g. +919876543210)"
            }
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full p-2 rounded-md border border-gray-300 dark:border-gray-700 bg-transparent"
          />
          <input
            type="password"
            placeholder="Enter password (default: 1234)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 rounded-md border border-gray-300 dark:border-gray-700 bg-transparent"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-md transition"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="grid grid-cols-2 gap-4 mt-4">
          {users.map((user) => (
            <motion.div
              key={user.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleCardClick(user)}
              className="cursor-pointer bg-indigo-100 dark:bg-indigo-800 text-indigo-700 dark:text-indigo-200 rounded-lg p-3 font-medium"
            >
              {user.name}
              <p className="text-sm opacity-70">{user.id}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
