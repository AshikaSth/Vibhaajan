"use client";
import { axiosAuth} from "@/utils/api/axiosAuth";


export const getGroupMembers= async () => {
    try{
        const response = await axiosAuth.get(`/members/`);
        console.log(response)
        return response.data;
    }catch(err){
        throw err;
    }
}

export const getBalance= async (userId) => {
    try{
        const response = await axiosAuth.get(`user/${userId}/balances`);
        return response.data;
    }catch(err){
        throw err;
    }
}