
import {JSX} from "react";
import { UserData } from "./users";


export interface MemberData {
  id: string;
  user: {
    id: string;
    username: string;
    email: string;
    avatar: string;
    first_name: string;
    last_name: string;
  };
  joined_at: string;
  is_owner: boolean;
}

export interface GroupData {
  id: string;   
  name: string;
  members: MemberData[];
  avatar: string;
  created_by:UserData;
  created_at:string;
  is_settled:boolean;
}


export interface GenerateInviteLinkResponse {
  invite_url: string;
}

export interface GroupButtonsProps {
  group: GroupData;
}

export interface SendInviteRequest {
  group: string;      
  emails: string[];   
}

export interface InviteDialogProps {
  group: { id: string; name: string };
  asChild?: boolean;
}


export interface GroupMembersProps {
  groupId: string;
}

