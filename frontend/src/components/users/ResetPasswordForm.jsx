"use client";

import React from "react";
import { toast } from "sonner";
import FormDialog from "../FormDialog";
import { requestPasswordReset } from "@/utils/auth";
import { ResetPasswordConfirmSchema } from "@/utils/zod";
import { useParams, useRouter } from "next/navigation";

const resetPasswordFieldsConfig = [
  {
    name: "new_password",
    label: "New Password",
    type: "password",
    placeholder: "Enter your new password",
  },
  {
    name: "re_new_password",
    label: "Confirm New Password",
    type: "password",
    placeholder: "Re-enter your new password",
  },
];

export default function ResetPasswordDialog() {
  const params = useParams();
  const router = useRouter();
  const uid = params.uid;
  const token = params.token;

  const handleSubmitResetPassword = async (formData) => {
    if (!uid || !token) {
      // This error should ideally be caught earlier or on page load,
      // but as a fallback, throw to trigger ErrorDialog.
      throw new Error(
        "Missing user ID or token from URL. Please ensure you used the full link from the email."
      );
    }

    try {
      await resetPasswordConfirm(
        uid,
        token,
        formData.new_password,
        formData.re_new_password
      );
      toast.success(
        "Password has been reset successfully! You can now log in."
      );
      router.push("/login"); // Redirect to login page on success
    } catch (error) {
      console.error("Password reset confirmation failed:", error);
      // FormDialog's catch block will handle displaying this error via ErrorDialog
      throw error; // Re-throw to propagate to FormDialog's catch
    }
  };

  const handleCancel = () => {
    console.log("Password reset cancelled.");
    toast.info("Password reset cancelled.");
    router.push("/login"); // Redirect to login or home on cancel
  };

  if (!uid || !token) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <h1 className="text-2xl font-bold text-red-600 mb-4">
          Invalid Reset Link
        </h1>
        <p className="text-muted-foreground">
          The password reset link is incomplete or malformed. Please ensure you
          copied the entire link from your email.
        </p>
        <Button
          onClick={() => router.push("/forgot-password")}
          className="mt-4"
        >
          Request New Link
        </Button>
      </div>
    );
  }
  return (
    <>
      <FormDialog
        dialogTitle="Set New Password"
        triggerButtonText="Reset Password" // This button would be on the page, not inside the dialog
        submitButtonText="Reset Password"
        cancelButtonText="Cancel"
        formSchema={ResetPasswordConfirmSchema}
        fieldsConfig={resetPasswordFieldsConfig}
        onSubmit={handleSubmitResetPassword}
        onCancel={handleCancel}
        // No defaultValues needed for a new password form
      />
    </>
  );
}
