"use client";
import { axiosAuth} from "@/utils/api/axiosAuth";
import { PaginatedActivityLogList } from "@/types/activity_logs";

export const getActivityLogs = async (): Promise<PaginatedActivityLogList> =>{
    try{
        const response = await axiosAuth.get<PaginatedActivityLogList>("/activity_logs/")
        return response.data
    }
    catch(err){
        throw err;
    }  
}