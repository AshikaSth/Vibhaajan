"use client";
import { MemberExpenseBalance } from "@/types/expenses";
import { GroupData } from "@/types/groups";
import { Settlement } from "@/types/settlements";
import { axiosAuth} from "@/utils/api/axiosAuth";


export const getGroups = async () =>{
    try{
        const response = await axiosAuth.get("/groups/")
        return response.data
    }
    catch(err){
        throw err;
    }  
}

export const getGroupById = async (groupId: string) => {
    try {
        const response = await axiosAuth.get(`/groups/${groupId}/`);
        return response.data;
    } catch (err) {
        throw err;
    }  
};

export const createGroup = async (formData :any) =>{
    try{
        const response = await axiosAuth.post("/groups/", formData)
        return response.data
    }
    catch(err){
        throw err;
    }  
}

export const deleteGroup = async (groupId:string) =>{
    try{
        const response = await axiosAuth.delete(`/groups/${groupId}/`)
        return response.data
    }
    catch(err){
        throw err;
    }  
}

export const updateGroup = async (groupId : string, formData : any) =>{
    try{
        const response = await axiosAuth.patch(`/groups/${groupId}/`,formData )
        return response.data
    }
    catch(err){
        throw err;
    }  
}

export const getGroupSettlements = async (
  groupId: string
): Promise<Settlement[]> => {
  try {
    const response = await axiosAuth.get<Settlement[]>(
      `/groups/${groupId}/settlements/`
    );
    return response.data;
  } catch (err) {
    throw err;
  }
};

export const getPersonalisedGroupExpenses = async (
  groupId: string
): Promise<MemberExpenseBalance> => {
  try {
    const response = await axiosAuth.get<MemberExpenseBalance>(
      `/groups/${groupId}/expenses/summary/`
    );
    return response.data;
  } catch (err) {
    throw err;
  }
};

export const leaveGroup = async (
  groupId: string
) => {
  try {
     const response = await axiosAuth.post(
      `/groups/leave_group/`,
      { group_id: groupId } 
    );
    return response.data; 
  } catch (err) {
    console.error('Failed to leave group:', err);
    throw err;
  }
};
