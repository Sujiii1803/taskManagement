const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const setupSocket = (server, app) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // Attach io to the global app object
  if(app) {
    app.set("socketio", io);
  }

  // Middleware to authenticate socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error("Authentication error"));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      
      if (!user) return next(new Error("Authentication error"));
      
      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Authentication error"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`User connected to socket: ${socket.user.name}`);
    
    // Join a room specific to the user's ID
    socket.join(socket.user.id.toString());

    socket.on("disconnect", () => {
      console.log(`User disconnected from socket: ${socket.user.name}`);
    });
  });

  return io;
};

module.exports = setupSocket;
