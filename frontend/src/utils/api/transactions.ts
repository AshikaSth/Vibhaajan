
"use client";
import { axiosAuth} from "@/utils/api/axiosAuth";

interface SettleDebtPayload {
  receiver_id: string;  
  amount: string;       
}

interface Transaction {
  transaction_id: string;
  group_id: string;
  payer_id: string;
  receiver_id: string;
  amount: string;
  message: string;
}

export const settleDebt = async (
  groupId: string,
  data: SettleDebtPayload
): Promise<Transaction> => {
  try {
    const response = await axiosAuth.post(`/transactions/${groupId}/settle-debt/`, data);
    return response.data;
  } catch (err) {
    throw err;
  }
};