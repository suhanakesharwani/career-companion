const DEFAULT_API_URL = "https://career-companion-backend-uhlf.onrender.com";

export const API_URL = (process.env.REACT_APP_API_URL || DEFAULT_API_URL).replace(/\/+$/, "");

export const WS_URL = API_URL.replace(/^http/, "ws");