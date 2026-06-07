const Task = require("../models/Task");
const catchAsync = require("../utils/catchAsync");
const ApiError = require("../utils/ApiError");
const Project = require("../models/Project");

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
exports.createTask = catchAsync(async (req, res, next) => {
  // If projectId is provided, check if it exists
  if (req.body.projectId) {
    const project = await Project.findById(req.body.projectId);
    if (!project) return next(new ApiError(404, "Project not found"));
  }

  const task = await Task.create(req.body);

  // If using socket.io, emit a new task event here
  const io = req.app.get("socketio");
  if (io && req.body.assignee) {
    io.to(req.body.assignee.toString()).emit("notification", {
      message: `You have been assigned a new task: ${task.title}`
    });
  }

  res.status(201).json({
    status: "success",
    data: {
      task
    }
  });
});

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Private
exports.getTasks = catchAsync(async (req, res, next) => {
  let query = {};
  
  if (req.query.projectId) query.projectId = req.query.projectId;
  if (req.query.status) query.status = req.query.status;
  if (req.query.priority) query.priority = req.query.priority;
  if (req.query.assignee) query.assignee = req.query.assignee;

  // Non-admins might only see their tasks or tasks for their projects
  if (req.user.role === "user") {
    query.assignee = req.user.id;
  }

  const tasks = await Task.find(query)
    .populate("assignee", "name email avatar")
    .populate("projectId", "title");

  res.status(200).json({
    status: "success",
    count: tasks.length,
    data: {
      tasks
    }
  });
});

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
exports.getTask = catchAsync(async (req, res, next) => {
  const task = await Task.findById(req.params.id)
    .populate("assignee", "name email avatar")
    .populate("projectId", "title")
    .populate("comments.user", "name avatar");

  if (!task) {
    return next(new ApiError(404, "Task not found"));
  }

  res.status(200).json({
    status: "success",
    data: {
      task
    }
  });
});

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = catchAsync(async (req, res, next) => {
  let task = await Task.findById(req.params.id);

  if (!task) {
    return next(new ApiError(404, "Task not found"));
  }

  task = await Task.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    status: "success",
    data: {
      task
    }
  });
});

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
exports.deleteTask = catchAsync(async (req, res, next) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return next(new ApiError(404, "Task not found"));
  }

  await task.deleteOne();

  res.status(200).json({
    status: "success",
    data: {}
  });
});

// @desc    Add comment to task
// @route   POST /api/tasks/:id/comments
// @access  Private
exports.addTaskComment = catchAsync(async (req, res, next) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return next(new ApiError(404, "Task not found"));
  }

  const newComment = {
    user: req.user.id,
    text: req.body.text
  };

  task.comments.push(newComment);
  await task.save();

  res.status(201).json({
    status: "success",
    data: {
      task
    }
  });
});
