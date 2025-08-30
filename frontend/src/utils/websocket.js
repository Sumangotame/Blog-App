// src/utils/websocket.js
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

let stompClient = null;

/**
 * Connect to WebSocket server and subscribe to /topic/posts.
 * @param {Function} onMessageReceived Callback with new post object
 */
export const connectWebSocket = (onMessageReceived) => {
  // Already connected, do nothing
  if (stompClient && stompClient.connected) return;

  const socket = new SockJS("http://localhost:8080/ws"); // backend SockJS endpoint
  stompClient = new Client({
    webSocketFactory: () => socket,
    debug: (str) => console.log("[STOMP]", str),
    reconnectDelay: 5000, // auto reconnect
  });

  stompClient.onConnect = () => {
    console.log("WebSocket connected");

    // Subscribe to new posts
    stompClient.subscribe("/topic/posts", (msg) => {
      try {
        const post = JSON.parse(msg.body); // backend must send JSON object
        if (onMessageReceived) onMessageReceived(post);
      } catch (err) {
        console.error("Failed to parse WS message:", err, msg.body);
      }
    });
  };

  stompClient.onStompError = (err) => {
    console.error("STOMP error:", err);
  };

  stompClient.onWebSocketClose = () => {
    console.log("WebSocket connection closed");
  };

  stompClient.activate();
};

/**
 * Disconnect WebSocket safely
 */
export const disconnectWebSocket = () => {
  if (stompClient) {
    stompClient.deactivate();
    console.log("WebSocket disconnected");
    stompClient = null;
  }
};
