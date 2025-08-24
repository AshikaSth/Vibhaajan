import { z } from "zod";

const payerSchema = z.object({
  member: z.string(),
  amount_paid: z.number().min(0, "Amount paid must be non-negative").optional(), 
  selected: z.boolean(),
});

const shareSchema = z.object({
  member: z.string(),
  amount: z.number().min(0, "Amount owed must be non-negative").optional(), 
  percentage: z.number().min(0, "Percentage must be non-negative").optional(), 
  selected: z.boolean(),
});

export const AddExpenseFormSchema = z
  .object({
    title: z.string().min(1, "Expense name is required"),
    total_amount: z.number().min(0, "Total amount must be non-negative"),
    split_type: z.enum(["EQUAL", "UNEQUAL", "PERCENTAGE"]),
    category: z.string().min(1, "Category is required"),
    payers_data: z.array(payerSchema),
    shares_data: z.array(shareSchema),
    notes: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.payers_data.some((p) => p.selected && (p.amount_paid ?? 0) > 0)) {
      ctx.addIssue({
        path: ["payers_data"],
        message: "At least one payer must be selected with a positive amount",
        code: z.ZodIssueCode.custom,
      });
    }

    // CHANGE 5: Updated shares validation to handle numbers
    if (data.split_type === "UNEQUAL") {
      if (!data.shares_data.some((s) => s.selected && (s.amount ?? 0) > 0)) {
        ctx.addIssue({
          path: ["shares_data"],
          message: "For UNEQUAL, at least one share must have a positive amount",
          code: z.ZodIssueCode.custom,
        });
      }
    }

    if (data.split_type === "PERCENTAGE") {
      const totalPercentage = data.shares_data
        .filter((s) => s.selected)
        .reduce((sum, s) => sum + (s.percentage ?? 0), 0);
      if (totalPercentage !== 100) {
        ctx.addIssue({
          path: ["shares_data"],
          message: "For PERCENTAGE, total must be 100%",
          code: z.ZodIssueCode.custom,
        });
      }
    }
  });

export type AddExpenseFormData = z.infer<typeof AddExpenseFormSchema>;