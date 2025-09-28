import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import fetch from "node-fetch";
import User from "./models/User.js";
import taskRoutes from "./routes/taskRoutes.js"; // ✅ Import task routes

dotenv.config()
const app = express();
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
// console.log("MY JWT SECRET IS SERVER:: " , JWT_SECRET)
// MongoDB connection
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ Connected to MongoDB"))
.catch(err => console.error("❌ MongoDB connection error:", err));

app.use(cors());
app.use(express.json());
// 🏠 Default route
app.get("/", (req, res) => {
  res.send("🧠 Ollama AI Task Suggestion API is running.");
});

// ✅ Auth: Signup
app.post("/auth/signup", async (req, res) => {
  const { email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ email, password: hashedPassword });
    await newUser.save();

    res.json({ message: "User registered successfully" });
  } catch (err) {
    console.error("Signup error:", err.message);
    res.status(500).json({ error: "Signup failed" });
  }
});

// ✅ Auth: Login
app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign({ userId: user._id }, JWT_SECRET);
    res.json({ token });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({ error: "Login failed" });
  }
});

// ✅ Protected Task Routes
app.use("/api/tasks", taskRoutes);

// 🔒 Example protected route
app.get("/protected", (req, res) => {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: "Missing token" });

  try {
    const token = auth.split(" ")[1];
    const payload = jwt.verify(token, JWT_SECRET);
    res.json({ message: "Welcome!", user: payload });
  } catch (err) {
    res.status(403).json({ error: "Invalid token" });
  }
});

// 🤖 AI Task Suggestion via Ollama
app.post("/suggest-tasks", async (req, res) => {
  const { userInput } = req.body;

  try {
    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3",
        prompt: userInput,
        stream: false,
      }),
    });
    const data = await response.json();
    res.json({ response: data.response.trim() });
  } catch (err) {
    console.error("🔴 Ollama fetch error:", err.message);
    res.status(500).json({ error: "Failed to get response from LLaMA 3" });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
