import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";

function TaskList({tasks , setTasks}) {
  const { token } = useAuth();

  // const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [filter, setFilter] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [editingId, setEditingId] = useState(null);
  const [editedText, setEditedText] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [loadingSuggestion, setLoadingSuggestion] = useState(false);
  const [userContext, setUserContext] = useState("");

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await fetch("/api/tasks", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const data = await res.json();
        setTasks(data.tasks || []);
      } catch (err) {
        console.error("Failed to fetch tasks:", err);
      }
    };

    if (token) fetchTasks();
  }, [token]);

  if (!token) {
    return (
      <div className="max-w-md mx-auto bg-white p-6 rounded-xl shadow-md">
        <p className="text-center text-red-500 font-semibold">
          Please log in to manage your tasks.
        </p>
      </div>
    );
  }

  const handleAddTask = async () => {
    if (newTask.trim() === "") return;

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: newTask, dueDate }),
      });

      if (!res.ok) throw new Error("Failed to add task");

      const data = await res.json();
      console.log("RECEIVED DATA :: " , data.task)
      const newTasks = [...tasks , data.task]
      setTasks(newTasks);
      setNewTask("");
      setDueDate("");
      setSuggestion("");
      
    } catch (err) {
      console.error("Failed to add task:", err);
    }
  };

  const getAISuggestion = async () => {
    try {
      setLoadingSuggestion(true);
      const prompt = userContext.trim()
        ? `Based on this context: "${userContext}", suggest one specific task I should do now. Keep it brief (5-10 words).`
        : "Suggest a productivity task (5-10 words)";

      const res = await fetch("/suggest-tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userInput: prompt }),
      });

      const data = await res.json();
      setSuggestion(data.response.trim());
      setNewTask(data.response.trim());
    } catch (err) {
      console.error("Failed to get suggestion:", err);
      setSuggestion("Failed to get suggestion. Please try again.");
    } finally {
      setLoadingSuggestion(false);
    }
  };

  const toggleTask = async (id, currentDone) => {
    try {
      await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ completed: !currentDone , completedAt: new Date().toISOString() }),
      });

      setTasks(tasks.map(task =>
        task._id === id ? { ...task, completed: !currentDone  , completedAt: new Date().toISOString()} : task
      ));
    } catch (err) {
      console.error("Failed to toggle task:", err);
    }
  };
  // useEffect(()=>console.log("new updates on task is :: " , tasks) , [tasks]);

  const deleteTask = async (id) => {
    try {
      await fetch(`/api/tasks/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTasks(tasks.filter(task => task._id !== id));
    } catch (err) {
      console.error("Failed to delete task:", err);
    }
  };

  const startEditing = (id) => {
    const task = tasks.find((t) => t._id === id);
    if (task) {
      setEditingId(id);
      setEditedText(task.text);
    }
  };

  const saveEdit = async () => {
    try {
      await fetch(`/api/tasks/${editingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: editedText }),
      });

      setTasks(tasks.map(task =>
        task._id === editingId ? { ...task, text: editedText } : task
      ));
      setEditingId(null);
      setEditedText("");
    } catch (err) {
      console.error("Failed to edit task:", err);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditedText("");
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === "completed") return task.completed;
    if (filter === "incomplete") return !task.completed;
    return true;
  });
  
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    switch (sortBy) {
      case "name-asc": return a.text.localeCompare(b.text);
      case "name-desc": return b.text.localeCompare(a.text);
      case "newest": return new Date(b.createdAt) - new Date(a.createdAt);
      case "oldest": return new Date(a.createdAt) - new Date(b.createdAt);
      case "completed-first": return (b.done ? 1 : 0) - (a.done ? 1 : 0);
      case "incomplete-first": return (a.done ? 1 : 0) - (b.done ? 1 : 0);
      case "due-soon": return new Date(a.dueDate || Infinity) - new Date(b.dueDate || Infinity);
      case "due-late": return new Date(b.dueDate || 0) - new Date(a.dueDate || 0);
      default: return 0;
    }
  });

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded-xl shadow-md">
      <h2 className="text-2xl font-semibold mb-4 text-center text-gray-800">Task Manager 📋</h2>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-1 text-gray-700">Describe your goal or mood:</label>
        <input
          type="text"
          placeholder="e.g. I feel distracted and want to focus"
          className="w-full border p-2 rounded"
          value={userContext}
          onChange={(e) => setUserContext(e.target.value)}
        />
      </div>

      <div className="flex gap-2 mb-2">
        <input
          type="text"
          placeholder="Add a new task"
          className="flex-1 border p-2 rounded"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="border p-2 rounded"
        />
      </div>

      <div className="flex gap-2 mb-4">
        <button
          onClick={handleAddTask}
          disabled={!newTask.trim()}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-blue-300"
        >
          Add
        </button>
        <button
          onClick={getAISuggestion}
          disabled={loadingSuggestion}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-green-300"
        >
          {loadingSuggestion ? "Suggesting..." : "Suggest"}
        </button>
      </div>

      {suggestion && (
        <div className="mb-4 p-2 bg-green-50 rounded text-sm text-green-700 flex items-center">
          <span className="mr-2">💡</span>
          <span>{suggestion}</span>
          <button
            onClick={() => setSuggestion("")}
            className="ml-auto text-gray-500 hover:text-gray-700"
          >
            ×
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-4 mb-4">
        <div className="flex-1 min-w-[120px]">
          <label className="block text-sm font-medium mb-1 text-gray-700">Filter:</label>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full border p-2 rounded"
          >
            <option value="all">All Tasks</option>
            <option value="completed">Completed</option>
            <option value="incomplete">Incomplete</option>
          </select>
        </div>

        <div className="flex-1 min-w-[120px]">
          <label className="block text-sm font-medium mb-1 text-gray-700">Sort By:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full border p-2 rounded"
          >
            <option value="default">Default</option>
            <option value="name-asc">Name (A-Z)</option>
            <option value="name-desc">Name (Z-A)</option>
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="completed-first">Completed First</option>
            <option value="incomplete-first">Incomplete First</option>
            <option value="due-soon">Due Soon</option>
            <option value="due-late">Due Late</option>
          </select>
        </div>
      </div>

      <ul className="divide-y divide-gray-200">
        {sortedTasks.length > 0 ? (
          sortedTasks.map((task) => {
            // console.log("TASK LEN IS :: " . sortedTasks)
          const isUrgent =
             task?.dueDate &&
             new Date(task.dueDate) < new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
            return (
              <li
                key={task._id}
                className={`py-3 px-2 hover:bg-gray-50 ${task.done ? "bg-gray-50" : ""} ${isUrgent ? "bg-red-100" : ""}`}
              >
                {editingId === task._id ? (
                  <div className="flex items-center gap-2">
                    <input
                      className="flex-1 border rounded p-2"
                      value={editedText}
                      onChange={(e) => setEditedText(e.target.value)}
                      autoFocus
                    />
                    <button onClick={saveEdit} className="px-3 py-1 bg-green-500 text-white rounded">
                      Save
                    </button>
                    <button onClick={cancelEdit} className="px-3 py-1 bg-gray-200 rounded">
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleTask(task._id, task.completed)}
                        className="h-4 w-4 mr-3"
                      />
                      <div>
                        <span className={task.completed ? "line-through text-gray-400" : "text-gray-700"}>
                          {task.text}
                        </span>
                        {task.dueDate && (
                          <span className="ml-2 text-xs text-gray-500">
                            (Due: {new Date(task.dueDate).toLocaleDateString()})
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => startEditing(task._id)} className="text-yellow-600">
                        ✏️
                      </button>
                      <button onClick={() => deleteTask(task._id)} className="text-red-600">
                        🗑️
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })
        ) : (
          <li className="py-4 text-center text-gray-500">No tasks found. Add one above!</li>
        )}
      </ul>
    </div>
  );
}

export default TaskList;
