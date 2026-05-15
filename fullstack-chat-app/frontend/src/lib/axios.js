import axios from "axios";
import { getApiBaseUrl } from "./config.js";

export const axiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  withCredentials: true,
});
