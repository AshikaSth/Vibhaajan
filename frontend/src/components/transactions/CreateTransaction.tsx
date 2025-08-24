"use client";

import React from "react";
import { z } from "zod";
import FormDialog from "@/components/FormDialog";
import { createTransactionSchema, CreateTransactionFormData } from "@/utils/zod/transactionZod";
import { GroupData } from "@/types/groups";
import { settleDebt } from "@/utils/api/transactions";

export default function CreateTransaction({ group }: { group: GroupData }) {
  const memberOptions = group.members?.map(member => ({
    value: member.id,
    label: member.user.username,
  })) || [];

  const fieldsConfig = [
    {
      name: "amount",
      label: "Amount",
      type: "number", 
      placeholder: "Enter amount",
    },
    {
      name: "receiver_id",
      label: "Receiver",
      type: "select",
      options: memberOptions,
    },
  ];

  async function handleSubmit(data: FormData) {
    const amount = data.get("amount")?.toString();
    const receiver_id = data.get("receiver_id")?.toString();

    if (!amount || !receiver_id) {
      console.error("Amount or receiver_id is missing!");
      throw new Error("Amount or receiver_id is missing!");
    }

    try {
      const parsedData = createTransactionSchema.parse({ amount, receiver_id });
      const { amount: validatedAmount, receiver_id: validatedReceiverId } = parsedData;
      const txn = await settleDebt(group.id, { receiver_id: validatedReceiverId, amount: validatedAmount });
      console.log("Transaction created:", txn);
    } catch (error) {
      console.error("Error settling debt:", error);
      throw error; 
    }
  }

  return (
    <FormDialog
      dialogTitle="Settle Up"
      triggerButtonText="Settle Up"
      submitButtonText="Submit"
      cancelButtonText="Cancel"
      formSchema={createTransactionSchema}
      fieldsConfig={fieldsConfig}
      onSubmit={handleSubmit}
      defaultValues={{ amount: "100.00", receiver_id: memberOptions[0]?.value || "" }}
      onCancel={undefined}
      children={undefined}
    />
  );
}