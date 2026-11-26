/* // src/socket.js
import { io } from "socket.io-client";

const socket = io(`${import.meta.env.VITE_API_URL}`, {
  withCredentials: true,
  transports: ["websocket"], // Force WebSocket for reliability
});

export default socket;
 */



import { io } from "socket.io-client";

const socket = io(import.meta.env.VITE_API_URL, {
  autoConnect: true,
  withCredentials: true,
});

socket.on("connect", () => {
  console.log("✅ Seller socket connected:", socket.id);
});

socket.on("connect_error", (error) => {
  console.error("❌ Seller socket error:", error.message);
});

export default socket;
