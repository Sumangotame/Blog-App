// src/components/Button.jsx
import React from "react";
import { Link } from "react-router-dom";

export default function Button({ children, to, onClick, type = "button", color = "green" }) {
  const baseClasses =
    "px-4 py-2 rounded-lg font-medium transition focus:outline-none";

  const colorClasses = {
    green: "bg-green-600 text-white hover:bg-green-500",
    red: "bg-red-600 text-white hover:bg-red-500",
    gray: "bg-gray-400 text-white hover:bg-gray-500",
    blue: "bg-blue-600 text-white hover:bg-blue-500",
  };

  const classes = `${baseClasses} ${colorClasses[color] || colorClasses.green}`;

  if (to) {
    return (
      <Link to={to} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={classes}>
      {children}
    </button>
  );
}
