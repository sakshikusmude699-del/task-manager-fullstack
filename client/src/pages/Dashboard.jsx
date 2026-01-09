import { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await API.get("/tasks");
      setTasks(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addTask = async () => {
    if (!newTitle.trim()) return;
    try {
      await API.post("/tasks", { title: newTitle.trim() });
      setNewTitle("");
      setModalOpen(false);
      fetchTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteTask = async (id) => {
    try {
      await API.delete(`/tasks/${id}`);
      setTasks((t) => t.filter((x) => x._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleComplete = async (task) => {
    try {
      const updated = { completed: !task.completed };
      await API.patch(`/tasks/${task._id}`, updated);
      setTasks((prev) => prev.map((t) => (t._id === task._id ? { ...t, ...updated } : t)));
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (task) => {
    setEditingId(task._id);
    setEditingTitle(task.title);
  };

  const saveEdit = async (id) => {
    if (!editingTitle.trim()) return;
    try {
      await API.patch(`/tasks/${id}`, { title: editingTitle.trim() });
      setTasks((prev) => prev.map((t) => (t._id === id ? { ...t, title: editingTitle.trim() } : t)));
      setEditingId(null);
      setEditingTitle("");
    } catch (err) {
      console.error(err);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingTitle("");
  };

  const exportTasksAsCSV = () => {
    if (tasks.length === 0) {
      alert("No tasks to export!");
      return;
    }

    const headers = ["Title", "Status", "Created Date"];
    const rows = tasks.map((task) => [
      task.title,
      task.completed ? "Completed" : "Active",
      new Date(task.createdAt).toLocaleDateString(),
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute("download", `tasks_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = "hidden";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const counts = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    return { total, completed, pending: total - completed };
  }, [tasks]);

  const filtered = useMemo(() => {
    return tasks
      .filter((t) => t.title.toLowerCase().includes(search.toLowerCase()))
      .filter((t) => (filter === "all" ? true : filter === "completed" ? t.completed : !t.completed));
  }, [tasks, search, filter]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />

      <div className="max-w-4xl mx-auto p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-800 dark:text-gray-100">Your Tasks</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Stay focused — manage your day.</p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="text-center">
              <div className="text-sm text-gray-500 dark:text-gray-400">Total</div>
              <div className="text-lg font-bold dark:text-gray-100">{counts.total}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-500 dark:text-gray-400">Completed</div>
              <div className="text-lg font-bold text-green-600 dark:text-green-400">{counts.completed}</div>
            </div>
            <button
              onClick={exportTasksAsCSV}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md shadow transition"
              title="Export tasks as CSV"
            >
              📥 Export CSV
            </button>
            <button
              onClick={() => setModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow"
            >
              + New Task
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-4 rounded-lg shadow dark:shadow-lg">
          <div className="flex gap-4 mb-4">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks..."
              className="flex-1 border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100"
            />

            <div className="flex items-center gap-2">
              <button
                onClick={() => setFilter("all")}
                className={`px-3 py-2 rounded-md dark:text-gray-100 ${filter === "all" ? "bg-gray-100 dark:bg-gray-700" : "bg-white dark:bg-gray-800"}`}
              >
                All
              </button>
              <button
                onClick={() => setFilter("active")}
                className={`px-3 py-2 rounded-md dark:text-gray-100 ${filter === "active" ? "bg-gray-100 dark:bg-gray-700" : "bg-white dark:bg-gray-800"}`}
              >
                Active
              </button>
              <button
                onClick={() => setFilter("completed")}
                className={`px-3 py-2 rounded-md dark:text-gray-100 ${filter === "completed" ? "bg-gray-100 dark:bg-gray-700" : "bg-white dark:bg-gray-800"}`}
              >
                Completed
              </button>
            </div>
          </div>

          <div>
            {loading && <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">Loading tasks...</div>}

            {filtered.length === 0 && !loading ? (
              <div className="text-center text-gray-400 dark:text-gray-500 py-8">No tasks found. Add one!</div>
            ) : (
              <ul className="space-y-3">
                {filtered.map((task) => (
                  <li
                    key={task._id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 border rounded-md hover:shadow-sm bg-white dark:bg-gray-900 dark:border-gray-700"
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={!!task.completed}
                        onChange={() => toggleComplete(task)}
                        className="w-5 h-5 text-blue-600 rounded"
                      />

                      {editingId === task._id ? (
                        <input
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          className="border-b px-2 py-1 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600"
                        />
                      ) : (
                        <span className={`text-sm ${
                          task.completed
                            ? "line-through text-gray-400"
                            : "text-gray-800 dark:text-gray-100"
                        }`}>
                          {task.title}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      {editingId === task._id ? (
                        <>
                          <button onClick={() => saveEdit(task._id)} className="text-sm text-blue-600 dark:text-blue-400">Save</button>
                          <button onClick={cancelEdit} className="text-sm text-gray-500 dark:text-gray-400">Cancel</button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => startEdit(task)} className="text-sm text-indigo-600 dark:text-indigo-400">Edit</button>
                          <button onClick={() => deleteTask(task._id)} className="text-sm text-red-500 dark:text-red-400">Delete</button>
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-lg w-[90%] sm:w-96 shadow-lg">
            <h2 className="text-lg font-semibold mb-3 dark:text-gray-100">Add New Task</h2>
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Task title"
              className="w-full border px-3 py-2 rounded-md mb-4 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100"
            />
            <div className="flex justify-end gap-3">
              <button onClick={() => setModalOpen(false)} className="px-3 py-2 rounded-md border dark:border-gray-700 dark:text-gray-100">Cancel</button>
              <button onClick={addTask} className="px-3 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white">Add Task</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
