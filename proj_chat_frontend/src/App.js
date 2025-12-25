import { useEffect, useState } from "react";

function App() {
  const [socket, setSocket] = useState(null);
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [online, setOnline] = useState(0);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080");

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === "message") {
        setMessages((prev) => [
          ...prev,
          {
            type: "message",
            username: data.username,
            text: data.message,
          },
        ]);
      }

      if (data.type === "notification") {
        setMessages((prev) => [
          ...prev,
          {
            type: "notification",
            text: data.message,
          },
        ]);
        setOnline(data.online);
      }
    };

    setSocket(ws);
    return () => ws.close();
  }, []);

  const joinChat = () => {
    if (username.trim()) {
      socket.send(
        JSON.stringify({
          type: "join",
          username,
        })
      );
      setJoined(true);
    }
  };

  const sendMessage = () => {
    if (message.trim()) {
      socket.send(
        JSON.stringify({
          type: "message",
          message,
        })
      );
      setMessage("");
    }
  };

  return (
    <div
      style={{
        width: "360px",
        height: "600px",
        margin: "20px auto",
        background: "linear-gradient(180deg, #2c2f36, #1f2229)",
        borderRadius: "20px",
        padding: "12px",
        display: "flex",
        flexDirection: "column",
        fontFamily: "Arial, sans-serif",
        color: "#fff",
      }}
    >
      {!joined ? (
        /* JOIN SCREEN */
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <h2 style={{ marginBottom: "20px" }}>Join Chat</h2>

          <input
            placeholder="Enter your name"
            onChange={(e) => setUsername(e.target.value)}
            style={{
              width: "80%",
              padding: "12px",
              borderRadius: "12px",
              border: "none",
              outline: "none",
              marginBottom: "15px",
              background: "#3a3d46",
              color: "#fff",
            }}
          />

          <button
            onClick={joinChat}
            style={{
              padding: "10px 25px",
              borderRadius: "12px",
              border: "none",
              background: "#4caf50",
              color: "#fff",
              fontSize: "16px",
              cursor: "pointer",
            }}
          >
            Join
          </button>
        </div>
      ) : (
        <>
          {/* HEADER */}
          <div
            style={{
              textAlign: "center",
              padding: "8px",
              fontSize: "14px",
              opacity: 0.8,
            }}
          >
            Online Users: {online}
          </div>

          {/* MESSAGES */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "10px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            {messages.map((msg, i) => {
              if (msg.type === "notification") {
                return (
                  <div
                    key={i}
                    style={{
                      alignSelf: "center",
                      fontSize: "13px",
                      opacity: 0.6,
                    }}
                  >
                    🔔 {msg.text}
                  </div>
                );
              }

              const isMine = msg.username === username;

              return (
                <div
                  key={i}
                  style={{
                    alignSelf: isMine ? "flex-end" : "flex-start",
                    background: isMine ? "#4caf50" : "#3a3d46",
                    padding: "10px 14px",
                    borderRadius: "16px",
                    maxWidth: "75%",
                    fontSize: "14px",
                  }}
                >
                  {!isMine && (
                    <div
                      style={{
                        fontSize: "11px",
                        opacity: 0.7,
                        marginBottom: "3px",
                      }}
                    >
                      {msg.username}
                    </div>
                  )}
                  {msg.text}
                </div>
              );
            })}
          </div>

          {/* INPUT BOX */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px",
              background: "#2c2f36",
              borderRadius: "14px",
            }}
          >
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Message"
              style={{
                flex: 1,
                padding: "10px",
                borderRadius: "12px",
                border: "none",
                outline: "none",
                background: "#3a3d46",
                color: "#fff",
              }}
            />

            <button
              onClick={sendMessage}
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "50%",
                border: "none",
                background: "#4caf50",
                color: "#fff",
                fontSize: "16px",
                cursor: "pointer",
              }}
            >
              ➤
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
