"use client";
import React from "react";

export function Input({ value, onChange, type = "text", placeholder = "", className = "" }) {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`w-full border border-gray-300 dark:border-gray-700 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-900 ${className}`}
    />
  );
}
