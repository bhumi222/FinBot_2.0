// utils/transactionGenerator.js
import { getData, saveData } from "./storageUtils";

export const generateRandomTransaction = () => {
  const types = ["credit", "debit"];
  const categories = ["Groceries", "Bills", "Travel", "Salary", "Investments"];
  
  const newTxn = {
    id: Date.now(),
    type: types[Math.floor(Math.random() * types.length)],
    amount: Math.floor(Math.random() * 5000) + 500,
    category: categories[Math.floor(Math.random() * categories.length)],
    date: new Date().toLocaleString()
  };

  const txns = getData("transactions", []);
  txns.push(newTxn);
  saveData("transactions", txns);
  return newTxn;
};
