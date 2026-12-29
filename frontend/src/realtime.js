import { getSession } from "./session";

const WS_URL = import.meta.env.VITE_WS_URL || "ws://localhost:3000/ws";

export function connectRealtime(onEvent) {
  const session = getSession();
  if (!session?.token || typeof WebSocket === "undefined") return () => {};

  let socket;
  try {
    // O token é enviado no subprotocolo WebSocket, não na query string.
    socket = new WebSocket(WS_URL, ["project-manager", session.token]);
  } catch {
    return () => {};
  }

  socket.addEventListener("message", (message) => {
    try {
      onEvent(JSON.parse(message.data));
    } catch {
      // Ignora mensagens que não sejam JSON válido.
    }
  });

  return () => socket.close(1000, "Página fechada");
}
