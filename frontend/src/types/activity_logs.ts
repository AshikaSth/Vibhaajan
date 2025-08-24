import { UserData } from "./users";
type ActionTypeEnum = 'created_group' | 'updated_group' | 'deleted_group'| 'settled_group'| 
                'sent_invite' | 'canceled_invite' | 'accepted_invite' | 'expired_invite' | 
                'joined_group' | 'left_group' | 'removed_member' |
                'added_expense' |  'updated_expense' | 'deleted_expense' | 
                'recorded_settlement' | 'cleared_balances';
export interface ActivityLog{
    id: string;
    actor:string | null;
    actor_name:string;
    group:string | null;
    group_name:string;
    action_type: ActionTypeEnum;
    target:string;
    target_type:string;
    action_details?: string | null;
    metadata?: Record<string, any> | null;
    created_at:string;
}

export interface PaginatedActivityLogList{
    count: number;
    next:string | null;
    previous:string | null;
    results: ActivityLog[];
}