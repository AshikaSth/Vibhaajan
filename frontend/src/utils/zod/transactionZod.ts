import { z } from "zod";

export const createTransactionSchema = z.object({
  amount: z
    .string()
    .nonempty("Amount is required")
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
      message: "Amount must be a positive number",
    }),
  receiver_id: z
    .string()
    .nonempty("Receiver is required")
    .uuid("Receiver ID must be a valid UUID"),
});


export type CreateTransactionFormData = z.infer<typeof createTransactionSchema>;
