import React from "react";
import { CheckCircle, ListTodo } from "lucide-react";

function StatsPanel({ tasks }) {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const completionRate = total ? Math.round((completed / total) * 100) : 0;
  const today = new Date().toDateString();
  const completedToday = tasks.filter(t =>
    t.completed &&
    t.completedAt &&
    new Date(t.completedAt).toDateString() === today
  ).length;

  return (
    <div className="bg-white p-4 rounded-xl shadow space-y-2">
      <div className="text-lg font-semibold text-gray-800">📊 Stats Summary</div>
      <div className="flex justify-between text-sm text-gray-600">
        <div className="flex items-center gap-1">
          <ListTodo className="w-4 h-4" /> Tasks: <span className="font-bold">{total}</span>
        </div>
        <div className="flex items-center gap-1">
          <CheckCircle className="w-4 h-4 text-green-600" /> Done: <span className="font-bold">{completed}</span>
        </div>
        <div>{completionRate}% ✅</div>
      </div>
      {completedToday >= 3 && (
        <div className="text-green-700 text-sm mt-1">🔥 You're on a streak: {completedToday} today!</div>
      )}
    </div>
  );
}

export default StatsPanel;
