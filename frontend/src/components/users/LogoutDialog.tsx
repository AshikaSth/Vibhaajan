"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { logoutUser } from "@/utils/api/auth";
import { toast } from "sonner";
import { ErrorDialog } from "../ErrorDialog";
import { useRouter } from "next/navigation";

export function LogoutDialog() {
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorDialogMessage, setErrorDialogMessage] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const router = useRouter();
  const handleCloseErrorDialog = () => {
    setShowErrorDialog(false);
  };

  const handleLogoutConfirm = async () => {
    try {
      await logoutUser();
      toast.success("Logged out successfully!");
      router.push("/");
    } catch (err: any) {
      console.error("Logout failed:", err);
      let errorMessage = "An unexpected error occured during login.";
      if (err.response && err.response.data) {
        if (err.response.data.detail) {
          errorMessage = err.response.data.detail;
        } else if (typeof err.response.data === "string") {
          errorMessage = err.response.data;
        } else {
          errorMessage = JSON.stringify(err.response.data);
        }
      } else if (err.message) {
        errorMessage = err.message; // Axios message, network error
      }
      setErrorDialogMessage(errorMessage);
      setShowErrorDialog(true);
    }
  };

  return (
    <>
    <button onClick={() => setIsDialogOpen(true)}>
        Logout
      </button>

      <ConfirmDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        title="Confirm Logout"
        description="Are you sure you want to logout?"
        confirmButtonText="Logout"
        cancelButtonText="Cancel"
        onConfirm={handleLogoutConfirm}
      />
      <ErrorDialog
        isOpen={showErrorDialog}
        onClose={handleCloseErrorDialog}
        title="Logout Error"
        message={errorDialogMessage}
        actionButtonText="Try Again"
        onActionButtonClick={() => {
          handleCloseErrorDialog();
        }}
      />
    </>
  );
}
