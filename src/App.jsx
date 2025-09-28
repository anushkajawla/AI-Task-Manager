import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import TaskList from './components/TaskList';
import StatsPanel from './components/StatsPanel';
import WeeklyChart from './components/WeeklyChart';
import Mascot from './components/Mascot';
import Login from './components/LoginForm';
import Signup from './components/SignupForm';
import { useAuth } from './contexts/AuthContext';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ProtectedLayout />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </Router>
  );
}

function ProtectedLayout() {
  const { token } = useAuth();
  const [tasks, setTasks] = useState([]);

  if (!token) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="min-h-screen bg-blue-50 font-sans p-4 md:p-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column */}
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

        {/* Right Column */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <StatsPanel tasks={tasks} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;