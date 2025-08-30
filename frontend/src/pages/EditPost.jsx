// src/pages/EditPost.jsx
import { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import { FiArrowLeft, FiFileText, FiImage, FiEdit } from "react-icons/fi";

export default function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [existingImage, setExistingImage] = useState(null);
  const [message, setMessage] = useState(""); // <-- For notifications
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.token) {
      navigate("/");
      return;
    }

    const fetchPost = async () => {
      try {
        const res = await axios.get(`/posts/${id}`, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        const post = res.data;
        setTitle(post.title);
        setContent(post.content);
        if (post.imageUrl) setExistingImage(`http://localhost:8080${post.imageUrl}`);
      } catch (err) {
        console.error("Error loading post:", err);
        setError("Could not load post");
        setTimeout(() => navigate("/dashboard"), 2000);
      }
    };

    fetchPost();
  }, [id, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("content", content);
      if (image) formData.append("image", image);

      await axios.put(`/posts/${id}`, formData, {
        headers: {
          Authorization: `Bearer ${user.token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setMessage("Post updated successfully!");
      setTimeout(() => navigate("/dashboard"), 1500); // auto-redirect
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Update failed");
      setTimeout(() => setError(""), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-green-100 via-green-200 to-green-100 p-8 flex items-center justify-center">
      <div className="bg-white shadow-lg rounded-2xl p-8 sm:p-10 w-full max-w-3xl relative">
        {/* Notification */}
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
            <FiEdit className="text-green-600" /> Edit Post
          </h2>
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          >
            <FiArrowLeft /> Back
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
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
              rows="6"
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-green-400 focus:outline-none transition resize-none"
              required
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">Image (optional)</label>

            {(image || existingImage) && (
              <div className="mb-4">
                <img
                  src={image ? URL.createObjectURL(image) : existingImage}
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

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row justify-end gap-4 mt-4">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
            >
              <FiArrowLeft /> Cancel
            </button>
            <button
              type="submit"
              className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-500 transition"
            >
              <FiEdit /> Update
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
