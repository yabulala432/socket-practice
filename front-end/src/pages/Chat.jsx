import React, { useEffect, useState } from "react";
import socket from "../socket/socket";
import { useDispatch, useSelector } from "react-redux";
import { addMessage, setMessages } from "../redux/chatSlice";
import axios from "axios";

const Chat = () => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [text, setText] = useState("");
  const dispatch = useDispatch();
  const messages = useSelector((state) => state.chat.messages);

  useEffect(() => {
    axios

      .get(`http://localhost:5000/api/users`)
      .then((res) => setUsers(res.data));
  }, []);

  const onSelectUser = (userId) => {
    setCurrentUserId(userId);
  };

  const onSelectRecipient = (recipientId) => {
    setSelectedUser(recipientId);
  };

  useEffect(() => {
    if (currentUserId && selectedUser) {
      socket.emit("add-user", currentUserId);

      axios
        .get(
          `http://localhost:5000/api/messages/${currentUserId}/${selectedUser}`
        )
        .then((res) => dispatch(setMessages(res.data)));

      socket.on("receive-msg", (data) => {
        dispatch(addMessage({ ...data, sender: data.sender }));
      });

      return () => {
        socket.off("receive-msg");
      };
    }
  }, [currentUserId, selectedUser, dispatch]);

  const sendMessage = () => {
    if (currentUserId && selectedUser) {
      const msg = { sender: currentUserId, receiver: selectedUser, text };
      socket.emit("send-msg", msg);
      dispatch(addMessage(msg));
      setText("");
    }
  };

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-around",
          padding: "20px",
          // backgroundColor: "#f0f0f0",
          // height: "100vh",
        }}
      >
        {users.length > 0 && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              border: "1px solid #ccc",
              padding: "10px",
              width: "300px",
            }}
          >
            <h2>Select a user:</h2>
            {users.map((user) => (
              <div
                key={user._id}
                className="card"
                onClick={() => onSelectUser(user._id)}
                style={{
                  cursor: "pointer",
                  marginBottom: "10px",
                  padding: "10px",
                  border: "1px solid #ccc",
                }}
              >
                <p>ID: {user._id}</p>
                <p>Email: {user.email}</p>
                <p>Name: {user.username}</p>
              </div>
            ))}
          </div>
        )}
        {currentUserId && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              border: "1px solid #ccc",
              padding: "10px",
              width: "300px",
            }}
          >
            <h2>Select a recipient:</h2>
            {users.map((user) => (
              <div
                key={user._id}
                className="card"
                onClick={() => onSelectRecipient(user._id)}
                style={{
                  cursor: "pointer",
                  marginBottom: "10px",
                  padding: "10px",
                  border: "1px solid #ccc",
                }}
              >
                <p>ID: {user._id}</p>
                <p>Email: {user.email}</p>
                <p>Name: {user.username}</p>
              </div>
            ))}
          </div>
        )}
      </div>
      {/* {currentUserId && selectedUser && (
        <div>
          <div style={{ maxHeight: "400px", overflowY: "auto" }}>
            {messages.map((msg, i) => (
              <div key={i}>
                <b>{msg.sender === currentUserId ? "You" : "Them"}</b>:{" "}
                {msg.text}
              </div>
            ))}
          </div>

          <input value={text} onChange={(e) => setText(e.target.value)} />
          <button onClick={sendMessage}>Send</button>
        </div>
      )} */}
      {currentUserId && selectedUser && (
        <div
          style={{
            flex: 1,
            padding: "20px",
            overflowY: "auto",
          }}
        >
          <h2>Chat</h2>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              padding: "10px",
              overflowY: "auto",
            }}
          >
            {messages.map((msg, i) => (
              <div key={i} style={{ marginBottom: "10px", display: "flex" }}>
                {msg.sender === currentUserId ? (
                  <div style={{ textAlign: "right", flex: 1, marginRight: 10 }}>
                    <b>You:</b> {msg.text}
                  </div>
                ) : (
                  <div style={{ textAlign: "left", flex: 1, marginLeft: 10 }}>
                    <b>Them:</b> {msg.text}
                  </div>
                )}
              </div>
            ))}
          </div>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            style={{
              width: "80%",
              padding: "10px",
              fontSize: "16px",
            }}
          />
          <button
            onClick={sendMessage}
            style={{
              width: "18%",
              padding: "10px",
              fontSize: "16px",
            }}
          >
            Send
          </button>
        </div>
      )}
    </>
  );
};

export default Chat;
