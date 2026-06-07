const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("../models/User");
const Project = require("../models/Project");
const Task = require("../models/Task");
const connectDB = require("../config/db");

dotenv.config();

connectDB();

const importData = async () => {
  try {
    await User.deleteMany();
    await Project.deleteMany();
    await Task.deleteMany();

    const createdUsers = await User.insertMany([
      {
        name: "Admin User",
        email: "admin@example.com",
        password: "password123",
        role: "admin",
      },
      {
        name: "Test User",
        email: "user@example.com",
        password: "password123",
        role: "user",
      },
    ]);

    const adminUser = createdUsers[0]._id;

    const createdProject = await Project.create({
      title: "Task Management Refactoring",
      description: "Refactor the frontend and backend architectures.",
      owner: adminUser,
      members: [adminUser, createdUsers[1]._id],
      status: "in-progress",
      dueDate: new Date(),
    });

    await Task.create({
      title: "Set up MongoDB",
      description: "Configure MongoDB Atlas connection.",
      status: "completed",
      priority: "high",
      assignee: adminUser,
      projectId: createdProject._id,
    });

    console.log("Data Imported!");
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await User.deleteMany();
    await Project.deleteMany();
    await Task.deleteMany();

    console.log("Data Destroyed!");
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

if (process.argv[2] === "-d") {
  destroyData();
} else {
  importData();
}
