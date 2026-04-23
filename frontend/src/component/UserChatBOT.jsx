import { useEffect, useState, useRef } from "react";
import socket from "../pages/User/Socket";
import { useAppContext } from "../context/AppContext";
import { Send, User, Truck } from "lucide-react";

const UserChatBOT = () => {
  const { orderdetails } = useAppContext();
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

 useEffect(() => {
  if (
    !orderdetails?.orderId ||
    orderdetails?.status !== "ACTIVE"
  ) return;

  socket.emit("joinChat", { chatId: orderdetails.orderId });

  const handleNewMessage = (msg) => {
    setMessages((prev) => [...prev, msg]);
  };

  socket.on("newMessage", handleNewMessage);

  return () => {
    socket.off("newMessage", handleNewMessage);
  };
}, [orderdetails?.orderId, orderdetails?.status]); // ✅ FIXED

  const sendMessage = () => {
    if (!text.trim()) return;

    socket.emit("sendMessage", {
      chatId: orderdetails.orderId,
      sender: "user",
      text
    });

    setText("");
  };

  if (
  !orderdetails?.orderId ||
  orderdetails?.status !== "ACTIVE"
) return null;


  useEffect(() => {
  const rejoinChat = () => {
    if (orderdetails?.orderId && orderdetails?.status === "ACTIVE") {
      socket.emit("joinChat", {
        chatId: orderdetails.orderId
      });
      console.log("🔁 Rejoined chat:", orderdetails.orderId);
    }
  };

  socket.on("connect", rejoinChat);

  return () => socket.off("connect", rejoinChat);
}, [orderdetails]);


useEffect(() => {
  socket.on("chatClosed", () => {
    alert("Order completed. Chat closed.");
    setMessages([]);
  });

  return () => socket.off("chatClosed");
}, []);


  return (
    <div className="flex flex-col h-full">
      {/* Chat Messages Area */}
      <div className="flex-1 bg-gray-50 rounded-lg p-4 mb-4 overflow-y-auto" 
           style={{ minHeight: "400px", maxHeight: "600px" }}>
        
          <div className="space-y-3">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`flex items-start gap-2 max-w-[85%] sm:max-w-[70%] ${
                    m.sender === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                      m.sender === "user" 
                        ? "bg-blue-600" 
                        : "bg-green-600"
                    }`}
                  >
                    {m.sender === "user" ? (
                      <User className="w-5 h-5 text-white" />
                    ) : (
                      <Truck className="w-5 h-5 text-white" />
                    )}
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`px-4 py-2 rounded-2xl shadow-sm ${
                      m.sender === "user"
                        ? "bg-blue-600 text-white rounded-tr-sm"
                        : "bg-white text-gray-800 border border-gray-200 rounded-tl-sm"
                    }`}
                  >
                    <p className="text-xs font-semibold mb-1 opacity-75">
                      {m.sender === "user" ? "You" : "Driver"}
                    </p>
                    <p className="text-sm sm:text-base break-words">{m.text}</p>
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 p-4 rounded-b-lg">
        <div className="flex items-center gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type your message..."
            className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-full focus:border-blue-500 focus:outline-none text-sm sm:text-base transition-colors"
          />
          <button
            onClick={sendMessage}
            disabled={!text.trim()}
            className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 ${
              text.trim()
                ? "bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg"
                : "bg-gray-300 cursor-not-allowed"
            }`}
          >
            <Send className={`w-5 h-5 ${text.trim() ? "text-white" : "text-gray-500"}`} />
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2 text-center sm:text-left">
          Press Enter to send • Chat with your delivery driver in real-time
        </p>
      </div>
    </div>
  );
};

export default UserChatBOT;