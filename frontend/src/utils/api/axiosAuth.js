"use client";
import axios from "axios";
import {refreshToken} from  "@/utils/api/auth"
import {toast} from "sonner";
const API_BASE_URL = "http://localhost:8000/api/";
export const axiosPublic = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, 
  
});

export const axiosAuth = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, 
 
});

let isRefreshing = false;
let failedQueue = [];
const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = []
}

axiosAuth.interceptors.response.use(
  res => res,
  async err => {
    const originalRequest = err.config;

    if (
      err.response?.status === 401 &&
      !originalRequest._retry &&
 
      !originalRequest.url.includes("/login") &&
      !originalRequest.url.includes("/register") &&
      !originalRequest.url.includes("/logout") &&
      !originalRequest.url.includes("/refresh")
    ) {
      originalRequest._retry = true;

      if(isRefreshing){
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then(() => { 
            return axiosAuth(originalRequest); 
          })
          .catch((err) => Promise.reject(err));
      }
      isRefreshing = true;

      try {
      
        await refreshToken(); 
        processQueue(null); 
        return axiosAuth(originalRequest);
      } catch (err) {
        processQueue(err);
        toast.error("Session expired. Please log in again.");
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(err);
  }
)