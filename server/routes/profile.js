const router = require("express").Router();
const auth = require("../middleware/auth");
const User = require("../models/User");
const Task = require("../models/Task");

router.get("/", auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    const tasks = await Task.find({ userId: req.userId });

    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;

    res.json({
      user,
      stats: {
        total,
        completed,
        pending,
        completionRate: total === 0 ? 0 : Math.round((completed / total) * 100)
      },
      recentTasks: tasks.slice(-5).reverse()
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to load profile" });
  }
});

// Avatar upload endpoint
router.post("/avatar", auth, async (req, res) => {
  try {
    const { avatar } = req.body;
    if (!avatar) return res.status(400).json({ error: "No avatar provided" });

    const user = await User.findByIdAndUpdate(
      req.userId,
      { avatar },
      { new: true }
    ).select("-password");

    res.json({ user, message: "Avatar updated successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to update avatar" });
  }
});

module.exports = router;
