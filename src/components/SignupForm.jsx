import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom"; // ← import this

export default function SignupForm() {
  const { login } = useAuth();
  const navigate = useNavigate(); // ← hook to redirect
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");

  const handleSignup = async () => {
    if (password !== confirm) {
      setMessage("❌ Passwords do not match.");
      return;
    }
    try {
      const res = await fetch("/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        // Auto-login after signup
        const loginRes = await fetch("/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        const loginData = await loginRes.json();
        if (loginRes.ok && loginData.token) {
          login(loginData.token);
          setMessage("✅ Signed up and logged in!");
          navigate("/"); // ← redirect to dashboard
        } else {
          setMessage("✅ Signed up, but failed to log in.");
        }
      } else {
        setMessage(data.error || "❌ Signup failed.");
      }
    } catch (err) {
      console.error("Signup error:", err);
      setMessage("❌ Something went wrong.");
    }
  };

  return (
    <div className="p-4 border rounded max-w-md mx-auto mt-4">
      <h2 className="text-xl font-bold mb-2">Sign Up</h2>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full p-2 border rounded mb-2"
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full p-2 border rounded mb-2"
      />
      <input
        type="password"
        placeholder="Confirm Password"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        className="w-full p-2 border rounded mb-2"
      />
      <button
        onClick={handleSignup}
        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 w-full"
      >
        Sign Up
      </button>
      {message && <p className="mt-2 text-sm text-center">{message}</p>}
    </div>
  );
}
