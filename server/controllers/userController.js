const User = require("../models/User");
const catchAsync = require("../utils/catchAsync");
const ApiError = require("../utils/ApiError");

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
exports.getUserProfile = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    return next(new ApiError(404, "User not found"));
  }

  res.status(200).json({
    status: "success",
    data: {
      user
    }
  });
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateUserProfile = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    return next(new ApiError(404, "User not found"));
  }

  user.name = req.body.name || user.name;
  user.email = req.body.email || user.email;
  if (req.body.avatar) {
    user.avatar = req.body.avatar;
  }

  if (req.body.password) {
    user.password = req.body.password;
  }

  const updatedUser = await user.save();

  res.status(200).json({
    status: "success",
    data: {
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        avatar: updatedUser.avatar
      }
    }
  });
});

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin or Manager
exports.getUsers = catchAsync(async (req, res, next) => {
  const users = await User.find({}).select("-password");
  
  res.status(200).json({
    status: "success",
    count: users.length,
    data: {
      users
    }
  });
});
