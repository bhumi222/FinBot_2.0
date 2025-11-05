'use client';
import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card"; // ✅ Only import what exists
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from "recharts";

interface Ticket {
  id: number;
  responseTime: number;
  status: string;
  satisfaction: number;
}

const COLORS = ["#4F46E5", "#22C55E", "#EAB308", "#EF4444"];

export default function AnalyticsDashboard() {
  const [tickets, setTickets] = useState<Ticket[]>([]);

  // ✅ Load data from localStorage (optional)
  useEffect(() => {
    const saved = localStorage.getItem("chat_sessions");
    if (saved) {
      const sessions = JSON.parse(saved);
      const formatted = sessions.map((s: any, i: number) => ({
        id: i + 1,
        responseTime: Math.floor(Math.random() * 5) + 1,
        status: ["Resolved", "Pending", "Escalated"][i % 3],
        satisfaction: Math.floor(Math.random() * 5) + 1,
      }));
      setTickets(formatted);
    }
  }, []);

  // 📊 Chart Data
  const responseTimeData = tickets.map((t) => ({
    name: `Ticket ${t.id}`,
    time: t.responseTime,
  }));

  const ticketStatusData = [
    { name: "Resolved", value: tickets.filter((t) => t.status === "Resolved").length },
    { name: "Pending", value: tickets.filter((t) => t.status === "Pending").length },
    { name: "Escalated", value: tickets.filter((t) => t.status === "Escalated").length },
  ];

  const satisfactionData = [
    { rating: "⭐️⭐️⭐️⭐️⭐️", count: tickets.filter((t) => t.satisfaction === 5).length },
    { rating: "⭐️⭐️⭐️⭐️", count: tickets.filter((t) => t.satisfaction === 4).length },
    { rating: "⭐️⭐️⭐️", count: tickets.filter((t) => t.satisfaction === 3).length },
    { rating: "⭐️⭐️", count: tickets.filter((t) => t.satisfaction === 2).length },
    { rating: "⭐️", count: tickets.filter((t) => t.satisfaction === 1).length },
  ];

  return (
    <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300">
      <h1 className="text-2xl font-bold mb-6 text-indigo-600 dark:text-indigo-400">
        📊 Agent Analytics Dashboard
      </h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <Card className="p-5 text-center">
          <h2 className="text-lg font-semibold text-indigo-600">Avg. Response Time</h2>
          <CardContent>
            <p className="text-2xl font-bold mt-2">
              {tickets.length
                ? (
                    tickets.reduce((a, b) => a + b.responseTime, 0) / tickets.length
                  ).toFixed(1)
                : "0.0"}{" "}
              min
            </p>
          </CardContent>
        </Card>

        <Card className="p-5 text-center">
          <h2 className="text-lg font-semibold text-green-600">Resolved Tickets</h2>
          <CardContent>
            <p className="text-2xl font-bold mt-2">
              {ticketStatusData[0]?.value || 0}
            </p>
          </CardContent>
        </Card>

        <Card className="p-5 text-center">
          <h2 className="text-lg font-semibold text-yellow-600">Customer Satisfaction</h2>
          <CardContent>
            <p className="text-2xl font-bold mt-2">
              {(
                tickets.reduce((a, b) => a + b.satisfaction, 0) / (tickets.length || 1)
              ).toFixed(1)}{" "}
              / 5
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Response Time */}
        <Card className="p-5">
          <h2 className="font-semibold mb-4 text-indigo-600">Response Time</h2>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={responseTimeData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="time" fill="#4F46E5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Ticket Status */}
        <Card className="p-5">
          <h2 className="font-semibold mb-4 text-indigo-600">Ticket Status</h2>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={ticketStatusData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label
                >
                  {ticketStatusData.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Satisfaction */}
        <Card className="p-5 lg:col-span-2">
          <h2 className="font-semibold mb-4 text-indigo-600">
            Customer Satisfaction Ratings
          </h2>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={satisfactionData}>
                <XAxis dataKey="rating" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#22C55E" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
