const express = require("express");
const { createServer } = require("http");
const { createMessageValidator } = require("./validators/message.validator.js");
const { Server } = require("socket.io");
const { connect } = require("mongoose");
const cors = require("cors");
const { Message } = require("./models/message.model.js");
const router = require("./routes/index.routes.js");

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

connect("mongodb://localhost:27017/chat", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });

app.use(cors());
app.use(express.json());

// Optional: APIs to fetch chat history
// app.get("/messages/:user1/:user2", async (req, res) => {
//   const { user1, user2 } = req.params;
//   const messages = await find({
//     $or: [
//       { sender: user1, receiver: user2 },
//       { sender: user2, receiver: user1 },
//     ],
//   }).sort("createdAt");
//   res.json(messages);
// });

app.post("/api/messages/:sender/:receiver", async (req, res) => {
  try {
    const { sender, receiver, text } = req.body;

    const validation = createMessageValidator.safeParse({
      sender,
      receiver,
      text,
    });
    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid request man !",
        errors: validation.error.errors,
      });
    }
    const message = new Message({ sender, receiver, text });
    await message.save();

    // Emit the message to the receiver using socket
    const sendSocket = onlineUsers.get(receiver);
    if (sendSocket) {
      io.to(sendSocket).emit("receive-msg", {
        sender,
        text,
        createdAt: message.createdAt,
      });
    }

    res.status(201).json(message);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating message" });
  }
});
const onlineUsers = new Map();

io.on("connection", (socket) => {
  socket.on("add-user", (userId) => {
    onlineUsers.set(userId, socket.id);
  });

  socket.on("send-msg", async ({ sender, receiver, text }) => {
    const message = new Message({ sender, receiver, text });
    await message.save();

    const sendSocket = onlineUsers.get(receiver);
    if (sendSocket) {
      io.to(sendSocket).emit("receive-msg", {
        sender,
        text,
        createdAt: message.createdAt,
      });
    }
  });
});

app.use("/api", router);

server.listen(5000, () => {
  console.log("Server running on port 5000");
});
