import { Group } from "next/dist/shared/lib/router/utils/route-regex";
import { GroupData, MemberData } from "./groups";
import { Expense } from "./expenses";


export interface Transaction {
  id: string;
  amount: number;
  is_settled:boolean;
  created_at: string;
  notes:string;
  group:GroupData;
payer: MemberData;
receiver: MemberData;
related_expense: Expense;
}


