const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

const rooms = {};

io.on("connection", (socket) => {

  socket.on("join-room", (roomId) => {
    socket.join(roomId);

    if (!rooms[roomId]) {
      rooms[roomId] = {
        currentTime: 0,
        isPlaying: false
      };
    }

    socket.emit("sync-state", rooms[roomId]);
  });

  socket.on("video-event", ({ roomId, type, time }) => {
    if (!rooms[roomId]) return;

    rooms[roomId].currentTime = time;
    rooms[roomId].isPlaying = type === "play";

    socket.to(roomId).emit("video-event", { type, time });
  });

  // 🔥 Chat Feature
  socket.on("chat-message", ({ roomId, message }) => {
    socket.to(roomId).emit("chat-message", message);
  });

});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log("Server running...");
});
