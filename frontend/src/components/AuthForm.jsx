// src/pages/AuthForm.jsx
import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import axios from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import Button from "../components/Button"; // ✅ import reusable Button

export default function AuthForm({ type = "login" }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState(""); 
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { setUser } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (type === "login") {
        const res = await axios.post("/auth/login", { username, password });
        setUser({ token: res.data.token, username: username, id: res.data.id });
        localStorage.setItem("token", res.data.token);
        navigate("/dashboard");
      } else {
        await axios.post("/auth/register", { username, password, email });
        alert("User registered!");
        navigate("/");
      }
    } catch (err) {
      alert(err.response?.data?.error || `${type} failed`);
    }
  };

  const inputClass =
    "w-full p-3 pl-10 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-1 transition";

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-r from-green-100 via-green-200 to-green-100">
      <form
        className="w-full max-w-md p-10 bg-white rounded-2xl shadow-xl space-y-6"
        onSubmit={handleSubmit}
      >
        <h2 className="text-2xl font-bold text-center text-green-600">
          {type === "login" ? "Login" : "Register"}
        </h2>

        {/* Username */}
        <div className="relative">
          <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            className={inputClass}
            required
          />
        </div>

        {/* Password */}
        <div className="relative">
          <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full p-3 pl-10 pr-10 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-1 transition"
            required
          />
          {showPassword ? (
            <FaEyeSlash
              onClick={() => setShowPassword(false)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 cursor-pointer"
            />
          ) : (
            <FaEye
              onClick={() => setShowPassword(true)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 cursor-pointer"
            />
          )}
        </div>

        {/* Email (only register) */}
        {type === "register" && (
          <div className="relative">
            <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className={inputClass}
              required
            />
          </div>
        )}

        {/* ✅ Use reusable Button instead of raw button */}
        <Button type="submit" color="green" className="w-full">
          {type === "login" ? "Login" : "Register"}
        </Button>

        <p className="text-center text-gray-600">
          {type === "login" ? (
            <>
              Don’t have an account?{" "}
              <Link
                to="/register"
                className="text-green-600 font-semibold hover:underline"
              >
                Register
              </Link>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <Link
                to="/"
                className="text-green-600 font-semibold hover:underline"
              >
                Login
              </Link>
            </>
          )}
        </p>
      </form>
    </div>
  );
}
