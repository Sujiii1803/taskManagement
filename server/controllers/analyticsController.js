const Task = require("../models/Task");
const Project = require("../models/Project");
const User = require("../models/User");
const catchAsync = require("../utils/catchAsync");

// @desc    Get dashboard metrics
// @route   GET /api/analytics/dashboard
// @access  Private
exports.getDashboardMetrics = catchAsync(async (req, res, next) => {
  let query = {};
  if (req.user.role === "user") {
    query.assignee = req.user.id;
  }

  const tasks = await Task.find(query);
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === "completed").length;
  const inProgressTasks = tasks.filter(t => t.status === "in-progress").length;
  const todoTasks = tasks.filter(t => t.status === "todo").length;

  res.status(200).json({
    status: "success",
    data: {
      metrics: {
        totalTasks,
        completedTasks,
        inProgressTasks,
        todoTasks
      }
    }
  });
});

// @desc    Get productivity trends
// @route   GET /api/analytics/trends
// @access  Private
exports.getTrends = catchAsync(async (req, res, next) => {
  // Simple aggregation for completed tasks over time (mocked for simplicity here, can be expanded)
  res.status(200).json({
    status: "success",
    data: {
      trends: [
        { name: "Mon", completed: 4 },
        { name: "Tue", completed: 3 },
        { name: "Wed", completed: 5 },
        { name: "Thu", completed: 7 },
        { name: "Fri", completed: 2 }
      ]
    }
  });
});
