import api from "./api";

export const register = (username, email, password) => {
  return api.post("register/", {
    username,
    email,
    password,
  });
};

export const login = (email, password) => {
  return api.post("login/", {
    email,
    password,
  });
};

export const demoLogin = () => {
  return api.post("demo-login/", null, { timeout: 90000 });
};

export const refreshToken = () => {
  return api.post("refresh/");
};

export const logout = () => {
  return api.post("logout/");
};

export default api;