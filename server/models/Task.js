import mongoose from "mongoose";
const taskSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  text: { type: String, required: true },
  date: { type: String }, // Optional due date
  completed: { type: Boolean, default: false },
  completedAt: { type: Date, default: null },
}, { timestamps: true }); // ✅ Important: adds createdAt and updatedAt

export default mongoose.model("Task", taskSchema);
