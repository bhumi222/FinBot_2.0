"use client";
import React, { useEffect, useState } from "react";
import { getData } from "../../utils/storageUtils";
import { generateRandomTransaction } from "../../utils/transactionGenerator";

export default function Dashboard() {
  const [transactions, setTransactions] = useState([]);

  // Load data once
  useEffect(() => {
    setTransactions(getData("transactions", []));
  }, []);

  // Polling every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      generateRandomTransaction();
      setTransactions(getData("transactions", []));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-6 bg-gray-900 text-white rounded-xl shadow-lg min-h-screen">
      <h2 className="text-2xl font-bold mb-4">Real-Time Dashboard</h2>
      <ul className="space-y-2">
        {transactions.slice(-5).reverse().map(txn => (
          <li key={txn.id} className="bg-gray-800 p-3 rounded-lg flex justify-between">
            <span>{txn.category}</span>
            <span className={txn.type === "credit" ? "text-green-400" : "text-red-400"}>
              ₹{txn.amount}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
