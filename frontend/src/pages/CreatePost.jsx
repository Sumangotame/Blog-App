// src/pages/CreatePost.jsx
import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import { FiArrowLeft, FiUploadCloud, FiFileText, FiImage } from "react-icons/fi";

export default function CreatePost() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState(""); // for success
  const [error, setError] = useState(""); // for error

  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("content", content);
      if (image) formData.append("image", image);

      await axios.post("/posts", formData, {
        headers: {
          Authorization: `Bearer ${user.token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setMessage("Post created successfully!");
      setTimeout(() => navigate("/dashboard"), 1500); // auto-redirect
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Post creation failed");
      setTimeout(() => setError(""), 3000); // hide error after 3s
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-green-100 via-green-200 to-green-100 p-8">
      <div className="max-w-3xl mx-auto relative">
        {/* Notifications */}
        {message && (
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-green-600 text-white px-6 py-2 rounded shadow-lg animate-fade-in-out">
            {message}
          </div>
        )}
        {error && (
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-red-600 text-white px-6 py-2 rounded shadow-lg animate-fade-in-out">
            {error}
          </div>
        )}

        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-green-700 flex items-center gap-2">
            <FiFileText className="text-green-600" /> Create New Post
          </h2>
          <Link
            to="/dashboard"
            className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          >
            <FiArrowLeft /> Back
          </Link>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-gray-700 font-medium mb-2">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter post title"
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-green-400 focus:outline-none transition"
                required
              />
            </div>

            {/* Content */}
            <div>
              <label className="block text-gray-700 font-medium mb-2">Content</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your content here..."
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-green-400 focus:outline-none transition"
                rows="6"
                required
              />
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-gray-700 font-medium mb-2">Upload Image</label>
              {image && (
                <div className="mb-4">
                  <img
                    src={URL.createObjectURL(image)}
                    alt="Preview"
                    className="w-full max-h-64 object-cover rounded-lg shadow"
                  />
                </div>
              )}
              <label className="inline-flex items-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-full cursor-pointer hover:bg-blue-500 transition">
                <FiImage />
                <span>{image ? "Change Image" : "Choose Image"}</span>
                <input
                  type="file"
                  onChange={(e) => setImage(e.target.files[0])}
                  accept="image/*"
                  className="hidden"
                />
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 p-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-500 transition"
            >
              <FiUploadCloud /> Publish Post
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
