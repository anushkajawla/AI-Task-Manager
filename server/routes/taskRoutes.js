import express from "express";
import Task from "../models/Task.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();
const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Middleware to authenticate user via JWT
const authenticate = (req, res, next) => {
const authHeader = req.headers.authorization;
if (!authHeader) return res.status(401).json({ error: "Missing token" });

try {
const token = authHeader.split(" ")[1];
const decoded = jwt.verify(token, JWT_SECRET);
req.userId = decoded.userId;

next();
} catch (err) {
    console.log("MY SECRET IS :: " , JWT_SECRET)
return res.status(403).json({ error: "Invalid token" });
}
};

// GET /api/tasks → Get all tasks for authenticated user
router.get("/", authenticate, async (req, res) => {
try {
const tasks = await Task.find({ userId: req.userId }).sort({ createdAt: -1 });
res.json({ tasks });
} catch (err) {
res.status(500).json({ error: "Failed to fetch tasks" });
}
});

// POST /api/tasks → Add a new task
router.post("/", authenticate, async (req, res) => {
const { text, dueDate } = req.body;
if (!text) return res.status(400).json({ error: "Task text is required" });

try {
const task = await Task.create({
text,
dueDate,
userId: req.userId,
});
res.status(201).json({ task });
} catch (err) {
res.status(500).json({ error: "Failed to create task" });
}
});

// PATCH /api/tasks/:id → Update task (text, done, etc.)
router.patch("/:id", authenticate, async (req, res) => {
try {
    console.log("got request")
const updated = await Task.findOneAndUpdate(
{ _id: req.params.id, userId: req.userId },
req.body,
{ new: true }
);
if (!updated) return res.status(404).json({ error: "Task not found" });
res.json({ task: updated });
} catch (err) {
res.status(500).json({ error: "Failed to update task" });
}
});

// DELETE /api/tasks/:id → Delete task
router.delete("/:id", authenticate, async (req, res) => {
try {
const deleted = await Task.findOneAndDelete({
_id: req.params.id,
userId: req.userId,
});
if (!deleted) return res.status(404).json({ error: "Task not found" });
res.json({ message: "Task deleted" });
} catch (err) {
res.status(500).json({ error: "Failed to delete task" });
}
});

export default router;