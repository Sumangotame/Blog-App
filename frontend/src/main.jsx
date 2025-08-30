window.global = window;  // ✅ polyfill global for SockJS
import React from "react";
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import AppHome from "./App"; // Landing page
import AuthForm from "./components/AuthForm";
import Dashboard from "./pages/Dashboard";
import CreatePost from "./pages/CreatePost";
import PostDetails from "./pages/PostDetails";
import EditPost from "./pages/EditPost";


ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <Router>
        <Routes>
          {/* <Route path="/" element={<AppHome />} /> */}
          <Route path="/" element={<AuthForm type="login" />} />
          <Route path="/register" element={<AuthForm type="register" />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/create" element={<CreatePost />} />
          <Route path="/post/:id" element={<PostDetails />} />
          <Route path="/posts/edit/:id" element={<EditPost />} />   {/* ✅ Add this */}
        </Routes>
      </Router>
    </AuthProvider>
  </React.StrictMode>
);
