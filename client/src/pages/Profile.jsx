import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import Navbar from "../components/Navbar";

export default function Profile() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = () => {
    API.get("/profile")
      .then(res => setData(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("avatar", file);

    try {
      await API.post("/profile/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      fetchProfile();
    } catch (err) {
      console.error("Avatar upload failed:", err);
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar />
        <p className="text-center mt-20 text-gray-500">Loading profile...</p>
      </div>
    );
  }

  const { user, stats, recentTasks } = data;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />

      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate("/dashboard")}
            className="bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100 px-4 py-2 rounded-md transition"
          >
            ← Back
          </button>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">
            Profile
          </h1>
        </div>

        {/* USER INFO */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow mb-6">
          <h2 className="text-xl font-semibold mb-4 dark:text-gray-100">User Info</h2>
          
          <div className="mb-4">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-3xl font-bold text-white overflow-hidden">
                {user.avatar ? (
                  <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  user.name.charAt(0).toUpperCase()
                )}
              </div>
              <label className="relative cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  disabled={uploading}
                  className="hidden"
                />
                <span className="text-sm bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md transition inline-block">
                  {uploading ? "Uploading..." : "📸 Upload Avatar"}
                </span>
              </label>
            </div>
          </div>
          
          <p className="text-gray-700 dark:text-gray-300"><b>Name:</b> {user.name}</p>
          <p className="text-gray-700 dark:text-gray-300"><b>Email:</b> {user.email}</p>
          <p className="text-gray-500 text-sm mt-2">
            Joined on {new Date(user._id.substring(0, 8) * 1000).toDateString()}
          </p>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
          <StatCard label="Total Tasks" value={stats.total} />
          <StatCard label="Completed" value={stats.completed} />
          <StatCard label="Pending" value={stats.pending} />
          <StatCard label="Completion %" value={`${stats.completionRate}%`} />
        </div>

        {/* RECENT TASKS */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4 dark:text-gray-100">📅 Activity Timeline</h2>

          {recentTasks.length === 0 ? (
            <p className="text-gray-500">No recent tasks</p>
          ) : (
            <div className="space-y-4">
              {recentTasks.map((task, index) => (
                <div key={task._id} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full ${task.completed ? "bg-green-500" : "bg-blue-500"}`}></div>
                    {index < recentTasks.length - 1 && <div className="w-0.5 h-12 bg-gray-300 dark:bg-gray-700 my-1"></div>}
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="flex justify-between items-start">
                      <span className={`text-sm font-medium ${task.completed ? "line-through text-gray-400" : "text-gray-800 dark:text-gray-200"}`}>
                        {task.title}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded ${task.completed ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" : "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"}`}>
                        {task.completed ? "✓ Completed" : "⏳ Active"}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {task.completed && task.completedAt
                        ? `Completed on ${new Date(task.completedAt).toLocaleDateString()}`
                        : `Created on ${new Date(task.createdAt).toLocaleDateString()}`
                      }
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="bg-white dark:bg-gray-900 p-4 rounded-lg shadow text-center">
      <div className="text-sm text-gray-500">{label}</div>
      <div className="text-2xl font-bold dark:text-gray-100">{value}</div>
    </div>
  );
}
