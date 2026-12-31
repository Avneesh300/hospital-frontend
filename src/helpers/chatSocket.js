// CRA: REACT_APP_WS_URL  |  Vite: import.meta.env.VITE_WS_URL
// const WS_URL = "ws://127.0.0.1:8090";
// const WS_URL = "ws://localhost:8090";
const WS_URL = "ws://hospital-backend-uat.onrender.com";
// Login ke baad jis key me access token save hota hai wahi likho
const TOKEN_KEY = "access_token";

let ws = null;
let authed = false;
let blocked = false;       // auth fail hone par infinite reconnect na ho
let manualClose = false;
let retry = 0;
let queue = [];
let reconnectTimer = null;
let pingTimer = null;
const handlers = new Set();

const emit = (data) =>
  handlers.forEach((h) => {
    try { h(data); } catch (e) { console.error(e); }
  });

export const isChatOnline = () => authed;

export function connectChat() {
  if (blocked) return;
  if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;

  const token = localStorage.getItem(TOKEN_KEY);
  const role = localStorage.getItem("user_role");
  if (!token || !["2", "3"].includes(role)) return;

  manualClose = false;
  clearTimeout(reconnectTimer);

  const socket = new WebSocket("ws://hospital-backend-uat.onrender.com");
  ws = socket;

  socket.onopen = () => {
    retry = 0;
    socket.send(JSON.stringify({ action: "auth", token }));
    clearInterval(pingTimer);
    pingTimer = setInterval(() => {
      if (socket.readyState === 1) socket.send(JSON.stringify({ action: "ping" }));
    }, 25000);
  };

  socket.onmessage = (e) => {
    let data;
    try { data = JSON.parse(e.data); } catch { return; }

    if (data.event === "authed") {
      authed = true;
      queue.forEach((m) => socket.send(JSON.stringify(m)));
      queue = [];
    }
    if (data.event === "auth_error") {
      blocked = true;
      authed = false;
    }
    emit(data);
  };

  socket.onclose = () => {
    if (ws !== socket) return;
    authed = false;
    clearInterval(pingTimer);
    emit({ event: "offline" });
    if (manualClose || blocked) return;
    const delay = Math.min(1000 * 2 ** retry++, 15000); // 1s, 2s, 4s ... 15s
    reconnectTimer = setTimeout(connectChat, delay);
  };
}

// handler subscribe karo; return = unsubscribe
export function onChat(handler) {
  handlers.add(handler);
  connectChat();
  return () => handlers.delete(handler);
}

export function sendChat(payload) {
  if (ws && ws.readyState === 1 && authed) {
    ws.send(JSON.stringify(payload));
  } else {
    queue.push(payload);
    connectChat();
  }
}

// logout par
export function closeChat() {
  manualClose = true;
  blocked = false;
  clearTimeout(reconnectTimer);
  clearInterval(pingTimer);
  queue = [];
  authed = false;
  if (ws) { ws.close(); ws = null; }
}

// token refresh hone ke baad / naya login ke baad
export function reconnectChat() {
  closeChat();
  blocked = false;
  retry = 0;
  connectChat();
}