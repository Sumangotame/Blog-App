// src/pages/PostDetails.jsx
import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import { FiArrowLeft, FiUser, FiClock, FiSend, FiEdit, FiTrash2 } from "react-icons/fi";

export default function PostDetails() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingContent, setEditingContent] = useState("");
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Fetch post and comments
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const resPost = await axios.get(`/posts/${id}`, {
          headers: { Authorization: `Bearer ${user?.token}` },
        });
        setPost(resPost.data);

        const resComments = await axios.get(`/comments/post/${id}`, {
          headers: { Authorization: `Bearer ${user?.token}` },
        });
        setComments(resComments.data);
      } catch (err) {
        console.error(err);
        alert("Failed to load post or comments");
        navigate("/dashboard");
      }
    };

    fetchPost();
  }, [id, user, navigate]);

  if (!post) return <p className="text-center mt-10 text-gray-500">Loading...</p>;

  // Add new comment
  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      const res = await axios.post(
        `/comments/post/${id}`,
        { content: newComment },
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );
      setComments([...comments, res.data]);
      setNewComment("");
    } catch (err) {
      console.error(err);
      alert("Failed to add comment");
    }
  };

  // Edit comment
  const handleEditComment = async (commentId) => {
    if (!editingContent.trim()) return;
    try {
      const res = await axios.put(
        `/comments/${commentId}`,
        { content: editingContent },
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );
      setComments(comments.map(c => (c.id === commentId ? res.data : c)));
      setEditingCommentId(null);
      setEditingContent("");
    } catch (err) {
      console.error(err);
      alert("Failed to edit comment");
    }
  };

  // Delete comment
  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Are you sure you want to delete this comment?")) return;
    try {
      await axios.delete(`/comments/${commentId}`, {
        headers: { Authorization: `Bearer ${user?.token}` },
      });
      setComments(comments.filter(c => c.id !== commentId));
    } catch (err) {
      console.error(err);
      alert("Failed to delete comment");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-green-100 via-green-200 to-green-100 p-8 flex justify-center">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-lg p-6 sm:p-10 space-y-6">
        {/* Post Header */}
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-bold text-gray-800">{post.title}</h2>
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          >
            <FiArrowLeft /> Back
          </button>
        </div>

        {/* Meta info */}
        <div className="flex flex-wrap gap-4 text-sm text-gray-500 items-center">
          <div className="flex items-center gap-1">
            <FiClock />
            <span>
              Created:{" "}
              {new Date(post.createdAt).toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>

          {post.updatedAt && post.updatedAt !== post.createdAt && (
            <div className="flex items-center gap-1">
              <FiClock />
              <span>
                Updated:{" "}
                {new Date(post.updatedAt).toLocaleString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          )}

          <div className="flex items-center gap-1">
            <FiUser /> <span>{post.author?.username || "Unknown"}</span>
          </div>
        </div>

        {/* Content */}
        <p className="text-gray-700 leading-relaxed whitespace-pre-line">{post.content}</p>

        {/* Image */}
        {post.imageUrl && (
          <img
            src={`http://localhost:8080${post.imageUrl}`}
            alt={post.title}
            className="w-full max-h-96 object-contain rounded-lg shadow-lg"
          />
        )}

        {/* Comments Section */}
        <div className="mt-8">
          <h3 className="text-xl font-semibold mb-4">Comments ({comments.length})</h3>

          {/* Add Comment */}
          {user && (
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-400 focus:outline-none"
              />
              <button
                onClick={handleAddComment}
                className="flex items-center gap-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-500 transition"
              >
                <FiSend /> Post
              </button>
            </div>
          )}

          {/* List Comments */}
          <div className="space-y-3">
            {comments.map((c) => (
              <div key={c.id} className="border rounded-lg p-3 bg-gray-50 flex flex-col">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium">{c.author?.username || "Unknown"}</span>
                  <span className="text-xs text-gray-400">
                    {new Date(c.createdAt).toLocaleString()}
                  </span>
                </div>

                {editingCommentId === c.id ? (
                  <div className="flex gap-2 mt-1">
                    <input
                      type="text"
                      value={editingContent}
                      onChange={(e) => setEditingContent(e.target.value)}
                      className="flex-1 px-3 py-1 border rounded-lg focus:ring-2 focus:ring-green-400 focus:outline-none"
                    />
                    <button
                      onClick={() => handleEditComment(c.id)}
                      className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingCommentId(null)}
                      className="px-3 py-1 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <p className="text-gray-700 whitespace-pre-line">{c.content}</p>
                )}

                {user?.id === c.author?.id && editingCommentId !== c.id && (
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => {
                        setEditingCommentId(c.id);
                        setEditingContent(c.content);
                      }}
                      className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
                    >
                      <FiEdit /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteComment(c.id)}
                      className="flex items-center gap-1 text-sm text-red-600 hover:underline"
                    >
                      <FiTrash2 /> Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
