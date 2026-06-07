const Project = require("../models/Project");
const Task = require("../models/Task");
const catchAsync = require("../utils/catchAsync");
const ApiError = require("../utils/ApiError");

// @desc    Create new project
// @route   POST /api/projects
// @access  Private
exports.createProject = catchAsync(async (req, res, next) => {
  const project = await Project.create({
    ...req.body,
    owner: req.user.id
  });

  res.status(201).json({
    status: "success",
    data: {
      project
    }
  });
});

// @desc    Get all projects
// @route   GET /api/projects
// @access  Private
exports.getProjects = catchAsync(async (req, res, next) => {
  // If user is admin/manager, they see all projects. Else, see projects they own or are members of
  let query;
  if (req.user.role === "admin" || req.user.role === "manager") {
    query = Project.find();
  } else {
    query = Project.find({ $or: [{ owner: req.user.id }, { members: req.user.id }] });
  }

  const projects = await query.populate("members", "name email avatar");

  res.status(200).json({
    status: "success",
    count: projects.length,
    data: {
      projects
    }
  });
});

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
exports.getProject = catchAsync(async (req, res, next) => {
  const project = await Project.findById(req.params.id).populate("members owner", "name email avatar");

  if (!project) {
    return next(new ApiError(404, "Project not found"));
  }

  res.status(200).json({
    status: "success",
    data: {
      project
    }
  });
});

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
exports.updateProject = catchAsync(async (req, res, next) => {
  let project = await Project.findById(req.params.id);

  if (!project) {
    return next(new ApiError(404, "Project not found"));
  }

  // Make sure user is owner or admin
  if (project.owner.toString() !== req.user.id && req.user.role !== "admin") {
    return next(new ApiError(403, "Not authorized to update this project"));
  }

  project = await Project.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    status: "success",
    data: {
      project
    }
  });
});

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
exports.deleteProject = catchAsync(async (req, res, next) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    return next(new ApiError(404, "Project not found"));
  }

  // Make sure user is owner or admin
  if (project.owner.toString() !== req.user.id && req.user.role !== "admin") {
    return next(new ApiError(403, "Not authorized to delete this project"));
  }

  await project.deleteOne();
  
  // Optionally: Delete associated tasks
  await Task.deleteMany({ projectId: req.params.id });

  res.status(200).json({
    status: "success",
    data: {}
  });
});

// @desc    Assign members to project
// @route   POST /api/projects/:id/members
// @access  Private
exports.assignMembers = catchAsync(async (req, res, next) => {
  const { members } = req.body; // Expects an array of user IDs

  const project = await Project.findById(req.params.id);
  if (!project) {
    return next(new ApiError(404, "Project not found"));
  }

  // Update members
  project.members = members;
  await project.save();

  res.status(200).json({
    status: "success",
    data: {
      project
    }
  });
});
