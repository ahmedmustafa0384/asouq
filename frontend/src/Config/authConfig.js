import axios from "axios";

const API_URL = `${import.meta.env.VITE_API_URL}/auth/user/google`;

export const loginWithGoogle = async (token) => {
  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
    throw new Error("VITE_GOOGLE_CLIENT_ID is not configured");
  }
  const { data } = await axios.post(API_URL, { token });
  localStorage.setItem("token", data.token);
  return data.user;
};
