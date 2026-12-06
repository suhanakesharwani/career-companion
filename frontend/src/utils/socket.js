import { WS_URL } from "../config";

let socket = null;

export const connectSocket = () => {
  socket = new WebSocket(`${WS_URL}/ws/interview/`);
  return socket;
};

export const getSocket = () => socket;