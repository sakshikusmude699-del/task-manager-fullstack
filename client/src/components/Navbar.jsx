import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

export default function Navbar() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="bg-white dark:bg-gray-900 shadow-sm px-4 sm:px-6 py-4 flex justify-between items-center">
      <h1 className="text-xl font-bold text-blue-600 dark:text-blue-400">
        Task Manager
      </h1>

      <div className="flex items-center gap-4">
        <button
          onClick={toggleTheme}
          className="text-xl hover:bg-gray-200 dark:hover:bg-gray-700 px-3 py-2 rounded transition"
          title="Toggle Dark Mode"
        >
          {isDark ? "☀️" : "🌙"}
        </button>

        <button
          onClick={logout}
          className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 font-medium"
        >
          Logout
        </button>

        <button
          onClick={() => navigate("/profile")}
          className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 px-3 py-2 rounded-md transition"
        >
          <span className="text-lg">👤</span>
          Profile
        </button>

      </div>
    </div>
  );
}
