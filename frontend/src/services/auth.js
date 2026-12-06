import axios from "axios";
import { API_URL } from "../config";

const API = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

export const register = (username, email, password) => {
  return API.post("register/", {
    username,
    email,
    password,
  });
};

export const login = (email, password) => {
  return API.post("login/", {
    email,
    password,
  });
};

export const refreshToken = () => {
  return API.post("refresh/");
};

export const logout = () => {
  return API.post("logout/");
};

export default API;