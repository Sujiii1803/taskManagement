const express = require("express");
const { getUserProfile, updateUserProfile, getUsers } = require("../controllers/userController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect); // All routes below are protected

router.route("/profile")
  .get(getUserProfile)
  .put(updateUserProfile);

// Only admin or manager can get all users
router.route("/").get(authorize("admin", "manager"), getUsers);

module.exports = router;
