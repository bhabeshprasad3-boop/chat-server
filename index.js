const express = require("express");
const app = express();
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*", // Sabko allow kiya hai
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log(`User Connected: ${socket.id}`);

  // JOIN ROOM LOGIC
  socket.on("join_room", (data) => {
    const { username, room } = data; // Username aur Room nikala
    socket.join(room); // User ko room mein add kiya

    console.log(`User with ID: ${socket.id} joined room: ${room}`);

    // System Message Create kiya
    const welcomeMessage = {
      room: room,
      author: "Chat Bot",
      message: `${username} has joined the chat! 👋`,
      time:
        new Date(Date.now()).getHours() +
        ":" +
        new Date(Date.now()).getMinutes(),
    };

    // Sirf baaki logo ko bataya ki koi naya aaya hai
    socket.to(room).emit("receive_message", welcomeMessage);
  });

  // SEND MESSAGE LOGIC
  socket.on("send_message", (data) => {
    socket.to(data.room).emit("receive_message", data);
  });

  socket.on("disconnect", () => {
    console.log("User Disconnected", socket.id);
  });
});

server.listen(3001, () => {
  console.log("SERVER RUNNING ON PORT 3001");
});