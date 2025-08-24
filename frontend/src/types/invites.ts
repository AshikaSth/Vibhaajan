
export interface InviteCreateResponse {
  id: number;
  group: number;
  email: string | null;
  invite_url: string;
  token: string;
  status: string;
  created_at: string;
  invited_by: number;
}

export interface InviteSendResponse {
    id: number;
    group: number;
    email: string;
    token: string;
    status: string;
    created_at: string;
    invited_by: number;
}

export interface InviteResponse {
    detail: string;
}