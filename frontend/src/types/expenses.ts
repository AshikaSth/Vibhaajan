import { GroupData, MemberData } from "./groups";
import { UserData } from "./users";

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export interface ExpensePayer { 
  id: string;
  member: MemberData;
  amount_paid: number; 
}

export interface ExpenseShare {  
  id: string;
  member: MemberData;
  amount_owed: number;  
}

export type SplitType = "EQUAL" | "UNEQUAL" | "PERCENTAGE";

export interface Expense {
  id: string;
  title: string;
  total_amount: number;
  created_at: string;
  group: GroupData;
  split_type: SplitType;
  notes: string;
  updated_at: string;
  category: Category;
  created_by: UserData;
  payers: ExpensePayer[];
  shares: ExpenseShare[];
}

export interface ExpenseCreatePayload {
  title: string;
  total_amount: number;
  split_type: "EQUAL" | "UNEQUAL" | "PERCENTAGE";
  notes?: string;
  category: string;
  group: string;
  payers_data: { member: string; amount_paid: string }[];
  shares_data: { member: string; amount?: string; percentage?: string }[];
}

export interface MemberExpenseBalance {
  group_id: string;
  member: string;
  expenses: {
    expense_id: string;
    expense_title: string;
    total_amount: string;
    you_paid: string;
    you_owe: string;
    net_balance: string;
    payers: { member: string; amount: string }[];
    sharers: { member: string; amount_owed: string }[];
    created_at: string;
  }[];
}
