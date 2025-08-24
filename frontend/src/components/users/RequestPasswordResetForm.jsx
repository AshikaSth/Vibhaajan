"use client";

import React from "react";
import { toast } from "sonner";
import FormDialog from "../FormDialog";
import { requestPasswordReset } from "@/utils/auth";
import { RequestPasswordResetSchema } from "@/utils/zod/userZod";

const fieldsConfig = [
  {
    name: "email",
    label: "Email Address",
    type: "email",
    placeholder: "Enter your registered email",
  },
];

export default function RequestPasswordResetForm() {
  const onSubmit = async (data) => {
    try {
      await requestPasswordReset(data.email);
      toast.success(
        "Password reset email sent! Please check your inbox (and spam folder)."
      );
    } catch (error) {
      console.error("Error initiating password reset:", error);
      throw error;
    }
  };

  const onCancel = () => {
    toast.info("Password reset request cancelled.");
  };

  return (
    <FormDialog
      dialogTitle="Forgot Password?"
      triggerButtonText="Forgot Password?"
      submitButtonText="Send Reset Link"
      cancelButtonText="Cancel"
      formSchema={RequestPasswordResetSchema}
      fieldsConfig={fieldsConfig}
      onSubmit={onSubmit}
      onCancel={onCancel}
    />
  );
}
