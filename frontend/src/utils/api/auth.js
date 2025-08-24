"use client";
import {axiosPublic, axiosAuth} from "@/utils/api/axiosAuth";



export const loginUser = async (email, password) =>{
    try{
        const response = await axiosPublic.post("users/login/", {email, password})
        return response.data
    }
    catch(err){
        
        throw err;
    }  
}

export const registerUser = async (email, username, password) =>{
    try{
        const response = await axiosPublic.post("users/register/", {email, username, password})
        const loginResponse = await loginUser(email, password);
      return loginResponse;
    }
    catch(err){
        throw err;
    }  
}


export const logoutUser = async () =>{
    try{
        const response = await axiosPublic.post("users/logout/")
        return response.data
    }
    catch(err){
        throw err;
    }  
}

export const refreshToken = async () =>{
    try{
        const response = await axiosPublic.post("users/refresh/")
        const accessToken=response.data.access
        return accessToken
    }
    catch(err){
        throw err;
    } 
}

export const getUser = async () => {
  try {
    const response = await axiosAuth.get("users/user-info/");
    return response.data
  } catch (err) {
     if (err.response?.status === 401) {
      console.warn("User is not authenticated");
      return null;
    }
    throw err;
  }
};

export const updateUserProfile = async (data) =>{
    try{
        const response = await axiosAuth.patch("users/user-info/", data);
        return response.data
    }catch(err){
        throw err;
    }
}

export const deleteAccount = async (data) =>{
    try{
        const response = await axiosAuth.delete("users/delete-account/", data);
        return response.data
    }catch(err){
        throw err;
    }
}


// export const requestPasswordReset = async (email) => {
//   try {
   
//     const response = await axiosAuth.post("users/reset_password/", { email });
//     return response.data; 
//   } catch (err) {
//     console.error("Error requesting password reset:", err.response?.data || err.message);
//     throw new Error(err.response?.data?.detail || err.response?.data?.email?.[0] || "Failed to send reset email. Please check your email.");
//   }
// };

// export const resetPasswordConfirm = async (uid, token, new_password, re_new_password) => {
//   try {
//     const response = await axiosAuth.post("users/reset_password_confirm/", {
//       uid,
//       token,
//       new_password,
//       re_new_password,
//     });
//     return response.data; 
//   } catch (err) {
//     console.error("Error confirming password reset:", err.response?.data || err.message);
//     let errorMessage = "Failed to reset password. Please try again.";
//     if (err.response?.data) {
//         if (err.response.data.new_password) {
//             errorMessage = err.response.data.new_password.join(" ");
//         } else if (err.response.data.token) {
//             errorMessage = "Invalid or expired reset link. Please request a new one.";
//         } else if (err.response.data.detail) {
//             errorMessage = err.response.data.detail;
//         }
//     }
//     throw new Error(errorMessage);
//   }
// };