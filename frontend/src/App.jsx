import { FaSignInAlt, FaUserPlus } from "react-icons/fa";
import { Link } from "react-router-dom";
import './App.css';

export default function App() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-r from-green-100 via-green-200 to-green-100">
      <div className="text-center p-10 bg-white rounded-2xl shadow-xl w-full max-w-md space-y-6">
        <h1 className="text-4xl font-bold text-green-600 mb-2 animate-pulse">Welcome to Blog App</h1>
        <p className="text-gray-600 mb-6">A modern blogging platform. Please register or login to continue.</p>

        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link
            to="/"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-500 hover:scale-105 transition transform"
          >
            <FaSignInAlt /> Login
          </Link>
          <Link
            to="/register"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-500 hover:scale-105 transition transform"
          >
            <FaUserPlus /> Register
          </Link>
        </div>
      </div>
    </div>
  );
}
