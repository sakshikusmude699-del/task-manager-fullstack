const router = require("express").Router();
const Task = require("../models/Task");
const auth = require("../middleware/auth");

router.post("/", auth, async (req, res) => {
  const task = new Task({
    userId: req.userId,
    title: req.body.title
  });
  await task.save();
  res.json(task);
});

router.get("/", auth, async (req, res) => {
  const tasks = await Task.find({ userId: req.userId });
  res.json(tasks);
});

router.delete("/:id", auth, async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.json("Task deleted");
});

// Update task (title, completed, etc.)
router.patch("/:id", auth, async (req, res) => {
  try {
    const updates = req.body;
    
    // If marking as completed, set completedAt timestamp
    if (updates.completed && !updates.completedAt) {
      updates.completedAt = new Date();
    }
    // If marking as incomplete, clear completedAt
    if (updates.completed === false) {
      updates.completedAt = null;
    }
    
    const task = await Task.findByIdAndUpdate(req.params.id, updates, { new: true });
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: "Update failed" });
  }
});

module.exports = router;
