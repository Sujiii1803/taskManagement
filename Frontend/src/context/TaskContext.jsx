import React, { createContext, useContext, useState, useEffect } from "react";
import apiServices from "../services/apiServices";
import { useAuth } from "./AuthContext";
import { toast } from "react-toastify";
import io from "socket.io-client";

const TaskContext = createContext();

export const TaskProvider = ({ children }) => {
  const { isAuthenticated, currentUser } = useAuth();
  
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (isAuthenticated) {
      fetchTasks();
      
      const token = localStorage.getItem("auth_token");
      const socketUrl = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";
      
      const newSocket = io(socketUrl, {
        auth: { token }
      });

      newSocket.on("notification", (data) => {
        toast.info(data.message);
        
        // Log activity locally
        const newActivity = {
          id: `act-${Date.now()}`,
          userId: "system",
          userName: "System Alert",
          action: "received notification",
          target: data.message,
          timestamp: new Date().toISOString()
        };
        setActivities((prev) => [newActivity, ...prev].slice(0, 30));
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    } else {
      setTasks([]);
      if (socket) {
        socket.close();
        setSocket(null);
      }
    }
  }, [isAuthenticated]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await apiServices.getTasks();
      const fetchedTasks = res.data.data.tasks.map(t => ({ ...t, id: t._id }));
      setTasks(fetchedTasks);
    } catch (error) {
      console.error("Failed to fetch tasks", error);
      toast.error("Could not load tasks");
    } finally {
      setLoading(false);
    }
  };

  const logActivity = (action, targetName) => {
    const userName = currentUser ? currentUser.name : "Anonymous User";
    const userId = currentUser ? currentUser.id : "anonymous";
    const newActivity = {
      id: `act-${Date.now()}`,
      userId,
      userName,
      action,
      target: targetName,
      timestamp: new Date().toISOString()
    };
    setActivities((prev) => [newActivity, ...prev].slice(0, 30));
  };

  const addTask = async (taskData) => {
    try {
      const payload = {
        ...taskData,
        assignee: taskData.assigneeId
      };
      const res = await apiServices.createTask(payload);
      const newTask = res.data.data.task;
      newTask.id = newTask._id;
      setTasks([newTask, ...tasks]);
      logActivity("created task", newTask.title);
      toast.success("Task created");
      return newTask;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create task");
      throw error;
    }
  };

  const updateTask = async (id, updatedFields) => {
    let oldTaskTitle = tasks.find(t => t.id === id)?.title || "Task";
    let statusChanged = !!updatedFields.status;

    try {
      const payload = {
        ...updatedFields,
        ...(updatedFields.assigneeId && { assignee: updatedFields.assigneeId })
      };
      const res = await apiServices.updateTask(id, payload);
      const updatedTask = res.data.data.task;
      updatedTask.id = updatedTask._id;

      setTasks(tasks.map((task) => (task.id === id ? updatedTask : task)));
      
      if (statusChanged) {
        logActivity(`moved task to ${updatedFields.status.replace("-", " ")}`, oldTaskTitle);
      } else {
        logActivity("updated task", oldTaskTitle);
      }
    } catch (error) {
      toast.error("Failed to update task");
      throw error;
    }
  };

  const deleteTask = async (id) => {
    const taskToDelete = tasks.find((t) => t.id === id);
    if (!taskToDelete) return;

    try {
      await apiServices.deleteTask(id);
      setTasks(tasks.filter((task) => task.id !== id));
      logActivity("deleted task", taskToDelete.title);
      toast.success("Task deleted");
    } catch (error) {
      toast.error("Failed to delete task");
      throw error;
    }
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        activities,
        loading,
        addTask,
        updateTask,
        deleteTask,
        logActivity,
        socket
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error("useTasks must be used within a TaskProvider");
  }
  return context;
};
