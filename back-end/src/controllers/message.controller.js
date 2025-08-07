const { createMessageValidator } = require("../validators/message.validator");
const { Message } = require("../models/message.model");
const { isValidObjectId } = require("mongoose");

// async function createMessage(req, res) {
//   try {
//     const { sender, receiver, text } = req.body;

//     const validation = createMessageValidator.safeParse({
//       sender,
//       receiver,
//       text,
//     });
//     if (!validation.success) {
//       return res.status(400).json({
//         message: "Invalid request man !",
//         errors: validation.error.errors,
//       });
//     }
//     const message = new Message({ sender, receiver, text });
//     await message.save();
//     res.status(201).json(message);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error creating message" });
//   }
// }

async function createMessage(req, res) {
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
    // const sendSocket = onlineUsers.get(receiver);
    // if (sendSocket) {
    io.to(sendSocket).emit("receive-msg", {
      sender,
      text,
      createdAt: message.createdAt,
    });
    // }

    res.status(201).json(message);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating message" });
  }
}

async function getMessages(req, res) {
  try {
    const { sender, receiver } = req.params;
    // check the user1 and 2 are valid ObjectId
    if (!sender || !receiver) {
      return res.status(400).json({ message: "Invalid user IDs one" });
    }
    if (
      isValidObjectId(sender) === false ||
      isValidObjectId(receiver) === false
    ) {
      return res.status(400).json({ message: "Invalid user IDs two" });
    }
    const messages = await Message.find({
      $or: [
        { sender: sender, receiver: receiver },
        { sender: receiver, receiver: sender },
      ],
    }).sort("createdAt");
    res.json(messages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching messages" });
  }
}

module.exports = { createMessage, getMessages };
