import { useEffect, useState, useContext } from "react";
import axios from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Button from "../components/Button";
import { connectWebSocket, disconnectWebSocket } from "../utils/websocket";
import { FiBookOpen, FiEdit, FiLogOut, FiPlus, FiMessageCircle } from "react-icons/fi";

export default function Dashboard() {
  const [posts, setPosts] = useState([]);
  const [showCommentInput, setShowCommentInput] = useState({});
  const [newComments, setNewComments] = useState({});
  const [notifications, setNotifications] = useState([]);

  const { user, setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  // Fetch all posts
  const fetchPosts = async () => {
    try {
      const res = await axios.get("/posts", {
        headers: { Authorization: `Bearer ${user.token}` },
      });

      const postsWithComments = await Promise.all(
        res.data.map(async (post) => {
          const commentsRes = await axios.get(`/comments/post/${post.id}`, {
            headers: { Authorization: `Bearer ${user.token}` },
          });
          return { ...post, comments: commentsRes.data };
        })
      );

      setPosts(postsWithComments);
    } catch (err) {
      console.error(err);
    }
  };

  // WebSocket setup
  useEffect(() => {
    if (!user?.token) {
      navigate("/");
      return;
    }

    fetchPosts();

    connectWebSocket((message) => {
      try {
        const newPost = typeof message === "string" ? JSON.parse(message) : message;

        // Avoid duplicates
        setPosts((prev) => {
          if (prev.find((p) => p.id === newPost.id)) return prev;
          return [newPost, ...prev];
        });

        // Show notification
        setNotifications((prev) => [
          ...prev,
          { id: Date.now(), type: "post", text: `New post: ${newPost.title}` },
        ]);

        // Remove notification after 5s
        setTimeout(() => {
          setNotifications((prev) => prev.filter((n) => n.id !== newPost.id));
        }, 5000);

      } catch (err) {
        console.error("Invalid WS message:", err, message);
      }
    });

    return () => disconnectWebSocket();
  }, [user, navigate]);

  const handleLogout = () => {
    setUser(null);
    navigate("/");
  };

  const handleDelete = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      await axios.delete(`/posts/${postId}`, {
        headers: { Authorization: `Bearer ${user?.token}` },
      });
      setPosts(posts.filter((p) => p.id !== postId));
    } catch (err) {
      alert(err.response?.data?.error || "Delete failed");
    }
  };

  const toggleCommentInput = (postId) => {
    setShowCommentInput((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const handleCommentChange = (postId, value) => {
    setNewComments((prev) => ({ ...prev, [postId]: value }));
  };

  const submitComment = async (postId) => {
    if (!newComments[postId]) return;
    try {
      const res = await axios.post(
        `/comments/post/${postId}`,
        { content: newComments[postId] },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );

      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? { ...post, comments: [...(post.comments || []), res.data] }
            : post
        )
      );

      setNewComments((prev) => ({ ...prev, [postId]: "" }));
      setShowCommentInput((prev) => ({ ...prev, [postId]: false }));

      // ✅ optional comment notification
      setNotifications((prev) => [
        ...prev,
        { id: Date.now(), type: "comment", text: `New comment on "${posts.find(p => p.id === postId)?.title}"` },
      ]);
      setTimeout(() => {
        setNotifications((prev) => prev.slice(1));
      }, 5000);

    } catch (err) {
      console.error(err);
      alert("Failed to post comment");
    }
  };

  return (
    <div className="min-h-screen w-full p-6 bg-gradient-to-r from-green-100 via-green-200 to-green-100 relative">

      {/* Notification panel */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-3">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`px-6 py-3 rounded-xl shadow-lg animate-slide-in ${
              n.type === "post" ? "bg-yellow-400 text-gray-900 border border-yellow-300" : 
              "bg-blue-400 text-white border border-blue-300"
            }`}
          >
            {n.text}
          </div>
        ))}
      </div>

      <div className="max-w-6xl mx-auto">
        {/* Top bar */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-green-700">Blog Dashboard</h1>
          <Button color="red" onClick={handleLogout}>
            <FiLogOut className="inline mr-2" /> Logout
          </Button>
        </div>

        {/* Section Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-700">All Blog Posts</h2>
          <Button to="/create" color="green">
            <FiPlus className="inline mr-2" /> New Post
          </Button>
        </div>

        {/* Posts */}
        {posts.length === 0 ? (
          <p className="text-gray-500 text-center">
            No posts yet. Create your first blog post!
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <div
                key={post.id}
                className={`group relative flex flex-col bg-white rounded-2xl shadow-md overflow-hidden 
                  hover:shadow-xl hover:-translate-y-1 transform transition-all duration-300`}
              >
                {post.imageUrl && (
                  <img
                    src={`http://localhost:8080${post.imageUrl}`}
                    alt={post.title}
                    className="h-48 w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                )}

                <div className="flex flex-col flex-1 p-5">
                  <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-1">
                    {post.title}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {post.content}
                  </p>

                  <div className="text-xs text-gray-500 space-y-1 border-t border-gray-100 pt-3">
                    <p className="flex items-center gap-1">
                      <FiEdit className="text-gray-400" /> By{" "}
                      <span className="font-medium">{post.author?.username || "Unknown"}</span>
                    </p>
                    <p className="flex items-center gap-1">
                      <FiBookOpen className="text-gray-400" />{" "}
                      {new Date(post.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 p-4 bg-gray-50 border-t">
                  <button
                    onClick={() => toggleCommentInput(post.id)}
                    className="flex items-center gap-1 text-blue-600 hover:underline text-sm"
                  >
                    <FiMessageCircle /> {showCommentInput[post.id] ? "Cancel" : `Comment (${post.comments?.length || 0})`}
                  </button>

                  {showCommentInput[post.id] && (
                    <div className="flex flex-col gap-2 mt-1">
                      <textarea
                        rows="2"
                        value={newComments[post.id] || ""}
                        onChange={(e) => handleCommentChange(post.id, e.target.value)}
                        className="border rounded p-2 w-full resize-none"
                        placeholder="Write your comment..."
                      />
                      <button
                        onClick={() => submitComment(post.id)}
                        className="self-end px-4 py-2 bg-green-600 text-white rounded hover:bg-green-500"
                      >
                        Post
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tailwind animation for slide-in */}
      <style>{`
        @keyframes slide-in {
          0% { transform: translateX(100%); opacity: 0; }
          100% { transform: translateX(0); opacity: 1; }
        }
        .animate-slide-in {
          animation: slide-in 0.5s ease forwards;
        }
      `}</style>
    </div>
  );
}
0