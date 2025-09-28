import React, { useState } from 'react';
import TaskList from './TaskList';
import StatsPanel from './StatsPanel';
import WeeklyChart from './WeeklyChart';
import Mascot from './Mascot';

function Dashboard() {
  const [tasks, setTasks] = useState([]);

  return (
    <div className="min-h-screen bg-blue-50 font-sans p-4 md:p-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-24">
                <Mascot />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Hi there! 👋</h1>
                <p className="text-sm text-gray-500">What are we accomplishing today?</p>
              </div>
            </div>
            <TaskList tasks={tasks} setTasks={setTasks} />
          </div>
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <WeeklyChart tasks={tasks} />
          </div>
        </div>
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <StatsPanel tasks={tasks} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
