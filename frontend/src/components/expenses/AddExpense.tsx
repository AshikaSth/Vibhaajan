"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AddExpenseFormData,
  AddExpenseFormSchema,
} from "@/utils/zod/expenseZod";
import { toast } from "sonner";
import { addExpense, getCategories } from "@/utils/api/expenses";
import { MemberData } from "@/types/groups";
import { ExpenseCreatePayload } from "@/types/expenses";
import { useRouter } from "next/navigation";

type SplitType = "EQUAL" | "UNEQUAL" | "PERCENTAGE";

interface AddExpenseFormProps {
  members: MemberData[];
  groups: { value: string; label: string }[];
  onSubmitSuccess?: () => void;
}

export default function AddExpenseForm({
  members,
  groups,
  onSubmitSuccess,
}: AddExpenseFormProps) {
  const [categories, setCategories] = useState<
    { value: string; label: string }[]
  >([]);
  const [isPayersOpen, setIsPayersOpen] = useState(false);
  const [isSharesOpen, setIsSharesOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const cats = await getCategories();
        setCategories(cats.map((cat) => ({ value: cat.id, label: cat.name })));
      } catch (error) {
        toast.error("Failed to fetch categories");
        console.error("Category Fetch Error:", error);
      }
    };
    fetchCategories();
  }, []);

  const defaultValues = useMemo<AddExpenseFormData>(
    () => ({
      title: "",
      total_amount: 0,
      split_type: "EQUAL",
      category: categories.length > 0 ? categories[0].value : "",
      payers_data: members.map((member) => ({
        member: member.id,
        amount_paid: 0,
        selected: false,
      })),
      shares_data: members.map((member) => ({
        member: member.id,
        amount: 0,
        percentage: 0,
        selected: false,
      })),
      notes: "",
    }),
    [categories, members]
  );

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
    clearErrors,
    setError,
  } = useForm<AddExpenseFormData>({
    resolver: zodResolver(AddExpenseFormSchema),
    defaultValues,
  });

  useEffect(() => {
    reset(defaultValues);
    clearErrors();
  }, [defaultValues, reset, clearErrors]);

  const splitType = useWatch({ control, name: "split_type" });
  const totalAmount = useWatch({ control, name: "total_amount" });
  const payersData = useWatch({ control, name: "payers_data" });
  const sharesData = useWatch({ control, name: "shares_data" });

  useEffect(() => {
    if (payersData) {
      const payersSum = payersData
        .filter((p) => p.selected)
        .reduce((sum, p) => sum + (p.amount_paid ?? 0), 0);
      if (payersSum !== totalAmount && payersSum !== 0) {
        toast.warning("Sum of amounts paid must equal total amount.");
        setError("payers_data", {
          type: "manual",
          message: "Sum of amounts paid does not match total amount.",
        });
      } else {
        clearErrors("payers_data");
      }
    }
    if (splitType === "UNEQUAL" && sharesData) {
      const sharesSum = sharesData
        .filter((s) => s.selected)
        .reduce((sum, s) => sum + (s.amount ?? 0), 0);
      if (sharesSum !== totalAmount && sharesSum !== 0) {
        toast.warning("Sum of shares must equal total amount.");
        setError("shares_data", {
          type: "manual",
          message: "Sum of shares does not match total amount.",
        });
      } else {
        clearErrors("shares_data");
      }
    }
  }, [payersData, sharesData, splitType, totalAmount, setError, clearErrors]);

  const onSubmit = async (data: AddExpenseFormData) => {
    try {
      console.log("Form Data:", JSON.stringify(data, null, 2));

      const payload: ExpenseCreatePayload = {
        title: data.title,
        total_amount: data.total_amount,
        split_type: data.split_type,
        notes: data.notes,
        category: data.category,
        group: groups[0].value,
        payers_data: data.payers_data
          .filter((payer) => payer.selected)
          .map((payer) => ({
            member: payer.member,
            amount_paid: (payer.amount_paid ?? 0).toFixed(2),
          })),
        shares_data: data.shares_data
          .filter((share) => share.selected)
          .map((share) => ({
            member: share.member,
            amount: share.amount != null ? share.amount.toFixed(2) : undefined,
            percentage:
              share.percentage != null
                ? share.percentage.toFixed(2)
                : undefined,
          })),
      };

      console.log("API Payload:", JSON.stringify(payload, null, 2));

      await addExpense(payload);
      toast.success("Expense added!");
      reset(defaultValues);
      clearErrors();
      router.refresh();
      onSubmitSuccess?.();
    } catch (error: any) {
      const errorMessage =
        error.response?.status === 400
          ? error.response?.data?.detail ||
            "Invalid data. Check amounts and try again."
          : error.response?.status === 404
          ? "API endpoint not found. Please check the server configuration."
          : error.response?.data?.message || "Failed to add expense";
      toast.error(errorMessage);
      console.error("Submission Error:", {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });
    }
  };

  const handleCancel = () => {
    toast.info("Expense creation cancelled.");
    reset(defaultValues);
    clearErrors();
    onSubmitSuccess?.();
  };

  useEffect(() => {
    if (errors.payers_data) {
      console.log("Payers Data Validation Error:", errors.payers_data);
    }
    if (errors.shares_data) {
      console.log("Shares Data Validation Error:", errors.shares_data);
    }
  }, [errors]);

  if (!categories.length) {
    return <div>Loading categories...</div>;
  }

  return (
    <div className="p-6 max-w-lg mx-auto bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">Add Expense</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block font-semibold mb-1">Expense Name</label>
          <input
            {...register("title")}
            type="text"
            placeholder="e.g., Lunch"
            className="w-full p-2 border rounded"
            disabled={isSubmitting}
          />
          {errors.title && (
            <p className="text-red-500 text-sm">{errors.title.message}</p>
          )}
        </div>

        <div>
          <label className="block font-semibold mb-1">Total Amount</label>
          <input
            {...register("total_amount", { valueAsNumber: true })}
            type="number"
            step="0.01"
            placeholder="0.00"
            className="w-full p-2 border rounded"
            disabled={isSubmitting}
          />
          {errors.total_amount && (
            <p className="text-red-500 text-sm">
              {errors.total_amount.message}
            </p>
          )}
        </div>

        <div>
          <label className="block font-semibold mb-1">Split Type</label>
          <select
            {...register("split_type")}
            className="w-full p-2 border rounded"
            disabled={isSubmitting}
          >
            <option value="EQUAL">Equal</option>
            <option value="UNEQUAL">Unequal</option>
            <option value="PERCENTAGE">Percentage</option>
          </select>
          {errors.split_type && (
            <p className="text-red-500 text-sm">{errors.split_type.message}</p>
          )}
        </div>

        <div>
          <label className="block font-semibold mb-1">Category</label>
          <select
            {...register("category")}
            className="w-full p-2 border rounded"
            disabled={isSubmitting}
          >
            {categories.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="text-red-500 text-sm">{errors.category.message}</p>
          )}
        </div>

        <div>
          <h3
            className="mb-2 font-semibold cursor-pointer select-none"
            onClick={() => setIsPayersOpen((open) => !open)}
          >
            Choose Payers (Who Paid) {isPayersOpen ? "▲" : "▼"}
          </h3>
          {isPayersOpen && (
            <div className="border rounded p-3 max-h-64 overflow-y-auto">
              {members.map((member, index) => (
                <div key={member.id} className="flex items-center gap-3 mb-2">
                  <input
                    type="checkbox"
                    {...register(`payers_data.${index}.selected`)}
                    id={`payer-selected-${member.id}`}
                    className="w-4 h-4"
                    disabled={isSubmitting}
                  />
                  <label
                    htmlFor={`payer-selected-${member.id}`}
                    className="flex-1"
                  >
                    {member.user.username}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register(`payers_data.${index}.amount_paid`, {
                      valueAsNumber: true,
                      min: {
                        value: 0,
                        message: "Amount paid must be non-negative",
                      },
                    })}
                    placeholder="Amount paid"
                    className="w-24 p-1 border rounded"
                    disabled={
                      isSubmitting ||
                      !control._formValues.payers_data[index].selected
                    }
                  />
                  <input
                    type="hidden"
                    {...register(`payers_data.${index}.member`)}
                    value={member.id}
                  />
                  {errors.payers_data?.[index]?.amount_paid && (
                    <p className="text-red-500 text-sm">
                      {errors.payers_data[index].amount_paid.message}
                    </p>
                  )}
                </div>
              ))}
              {errors.payers_data && (
                <p className="text-red-500 text-sm">
                  {errors.payers_data.message ||
                    "Please select at least one payer with a positive amount"}
                </p>
              )}
            </div>
          )}
        </div>

        {(splitType === "UNEQUAL" || splitType === "PERCENTAGE") && (
          <div>
            <h3
              className="mb-2 font-semibold cursor-pointer select-none"
              onClick={() => setIsSharesOpen((open) => !open)}
            >
              Choose Shares (Who Owes) {isSharesOpen ? "▲" : "▼"}
            </h3>
            {isSharesOpen && (
              <div className="border rounded p-3 max-h-64 overflow-y-auto">
                {members.map((member, index) => (
                  <div key={member.id} className="flex items-center gap-3 mb-2">
                    <input
                      type="checkbox"
                      {...register(`shares_data.${index}.selected`)}
                      id={`share-selected-${member.id}`}
                      className="w-4 h-4"
                      disabled={isSubmitting}
                    />
                    <label
                      htmlFor={`share-selected-${member.id}`}
                      className="flex-1"
                    >
                      {member.user.username}
                    </label>
                    {splitType === "UNEQUAL" ? (
                      <input
                        type="number"
                        step="0.01"
                        {...register(`shares_data.${index}.amount`, {
                          valueAsNumber: true,
                          min: {
                            value: 0,
                            message: "Amount owed must be non-negative",
                          },
                        })}
                        placeholder="Amount owed"
                        className="w-24 p-1 border rounded"
                        disabled={
                          isSubmitting ||
                          !control._formValues.shares_data[index].selected
                        }
                      />
                    ) : (
                      <input
                        type="number"
                        step="0.01"
                        {...register(`shares_data.${index}.percentage`, {
                          valueAsNumber: true,
                          min: {
                            value: 0,
                            message: "Percentage must be non-negative",
                          },
                          max: {
                            value: 100,
                            message: "Percentage cannot exceed 100",
                          },
                        })}
                        placeholder="Percentage"
                        className="w-24 p-1 border rounded"
                        disabled={
                          isSubmitting ||
                          !control._formValues.shares_data[index].selected
                        }
                      />
                    )}
                    <input
                      type="hidden"
                      {...register(`shares_data.${index}.member`)}
                      value={member.id}
                    />
                    {splitType === "UNEQUAL" &&
                      errors.shares_data?.[index]?.amount && (
                        <p className="text-red-500 text-sm">
                          {errors.shares_data[index].amount.message}
                        </p>
                      )}
                    {splitType === "PERCENTAGE" &&
                      errors.shares_data?.[index]?.percentage && (
                        <p className="text-red-500 text-sm">
                          {errors.shares_data[index].percentage.message}
                        </p>
                      )}
                  </div>
                ))}
                {errors.shares_data && (
                  <p className="text-red-500 text-sm">
                    {errors.shares_data.message ||
                      "Please select at least one share with valid values"}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        <div>
          <label className="block font-semibold mb-1">Notes (Optional)</label>
          <textarea
            {...register("notes")}
            placeholder="Any additional notes"
            className="w-full p-2 border rounded"
            disabled={isSubmitting}
          />
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Create"}
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
            disabled={isSubmitting}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
