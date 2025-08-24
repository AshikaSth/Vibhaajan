
"use client";
import { axiosAuth} from "@/utils/api/axiosAuth";
import { Expense, Category, ExpenseCreatePayload } from "@/types/expenses";

export const getCategories = async (): Promise<Category[]> =>{
    try{
        const response = await axiosAuth.get<Category[]>("/categories/")
        return response.data
    }
    catch(err){
        throw err;
    }  
}
export const getExpenses = async (): Promise<Expense[]> =>{
    try{
        const response = await axiosAuth.get<Expense[]>("/expenses/")
        return response.data
    }
    catch(err){
        throw err;
    }  
}

export const getExpenseById = async (expenseId: string): Promise<Expense> => {
    try {
        const response = await axiosAuth.get<Expense>(`/expenses/${expenseId}/`);
        return response.data;
    } catch (err) {
        throw err;
    }  
};

export async function addExpense(payload: ExpenseCreatePayload) {
  try {
    const response = await axiosAuth.post("/expenses/", payload);
    return response.data;
  } catch (error: any) {
    console.error("addExpense Error:", {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });
    throw error;
  }
}

export const deleteExpense = async (expenseId: string): Promise<void> => {
  try {
    await axiosAuth.delete(`/expenses/${expenseId}/`);
  } catch (err) {
    throw err;
  }
};


export const updateExpense = async(expenseId: string, formData: Partial<Expense>):Promise<Expense>  =>{
    try{
        const response = await axiosAuth.patch(`/expenses/${expenseId}/`,formData )
        return response.data
    }
    catch(err){
        throw err;
    }  
}

