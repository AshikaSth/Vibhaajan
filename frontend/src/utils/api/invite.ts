"use client";
import { axiosAuth} from "@/utils/api/axiosAuth";
import {InviteCreateResponse, InviteSendResponse, InviteResponse} from "@/types/invites";
import { GenerateInviteLinkResponse, SendInviteRequest } from "@/types/groups";
 
export async function sendInvite(groupId: string, emails: string[]) {
  try {
    const payload = { group: groupId, emails };
    const response = await axiosAuth.post("/invites/send_invite/", payload);
    console.log("sendInvite payload:", payload);
    console.log("sendInvite response:", response.data);
    return response.data; 
  } catch (error) {
    console.error("sendInvite API error:", error);
    throw new Error("Sending invite failed");
  }
}

export const createInviteURL = async (groupId: string): Promise<GenerateInviteLinkResponse> => {
  try {
    const response = await axiosAuth.post("/invites/create_url/", { group: groupId });
    return response.data;
  } catch (error) {
    console.error("createInviteURL API error:", error);
    throw new Error("Generating invite URL failed");
  }
};



export  const acceptInvite = async (token: string): Promise<InviteResponse> => {
    try {
      const response =await axiosAuth.post<InviteResponse>(`invites/accept/`,
        {token});
      return response.data;

    } catch (err) {
      throw err;

    }
  };


