let socket = null;

export const connectSocket = () => {
  const protocol =
    window.location.protocol === "https:" ? "wss://" : "ws://";

  const host = "career-companion-backend-uhlf.onrender.com";

  socket = new WebSocket(`${protocol}${host}/ws/interview/`);

  return socket;
};

export const getSocket = () => socket;