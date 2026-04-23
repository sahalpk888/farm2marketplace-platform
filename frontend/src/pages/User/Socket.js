// src/socket.js
import { io } from "socket.io-client";

const socket = io("http://localhost:4000", {
  withCredentials: true,
  transports: ["websocket"], // Force WebSocket for reliability
});

export default socket;
