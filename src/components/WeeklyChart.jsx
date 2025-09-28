import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer
} from "recharts";
import { format, subDays, isSameDay } from "date-fns";

function WeeklyChart({ tasks }) {
  console.log("getting :; " , tasks)
  // Generate last 7 days
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    const label = format(date, "EEE");

    // Count tasks completed on this date
    const count = tasks.filter(t =>
      t.completed &&
      t.completedAt &&
      isSameDay(new Date(t.completedAt), date)
    ).length;

    return { day: label, Completed: count };
  });
  

  return (
    <div className="bg-white p-4 rounded-xl shadow">
      <h3 className="text-lg font-semibold text-gray-800 mb-2">📈 Weekly Progress</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={days}>
          <XAxis dataKey="day" stroke="#888" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="Completed" fill="#60a5fa" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default WeeklyChart;
