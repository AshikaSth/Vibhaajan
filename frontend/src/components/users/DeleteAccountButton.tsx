import { useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { toast } from "sonner";
import { deleteAccount, logoutUser } from "@/utils/api/auth";
import { ErrorDialog } from "@/components/ErrorDialog";
import { Button } from "@/components/ui/button";

export default function DeleteAccountSection() {
  const [errorDialogMessage, setErrorDialogMessage] = useState("");
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const router = useRouter();
  const handleCloseErrorDialog = () => {
    setShowErrorDialog(false);
  };

  const handleDelete = async () => {
    try {
      await deleteAccount();

      await logoutUser(); 
      document.cookie = "access_token=; Max-Age=0; path=/";
      document.cookie = "refresh_token=; Max-Age=0; path=/";

      toast.success("Your account has been deleted.");
      router.push("/");
    } catch (error: any) {
      console.error("Delete account failed:", error);
      setErrorDialogMessage(
        error?.response?.data?.detail || error.message || "Unexpected error."
      );
      setShowErrorDialog(true);
      toast.error("Something went wrong while deleting the account.");
    }
  };

  return (
    <>
      <Button variant="destructive" onClick={() => setIsDialogOpen(true)}>
        Delete Account
      </Button>

      <ConfirmDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        title="Delete Your Account?"
        description="This action is permanent and cannot be undone. Are you sure you want to proceed?"
        confirmButtonText="Yes, delete"
        cancelButtonText="Cancel"
        onConfirm={handleDelete}
      />

      <ErrorDialog
        isOpen={showErrorDialog}
        onClose={handleCloseErrorDialog}
        title="Account Deletion Failed"
        message={errorDialogMessage}
        actionButtonText="Try Again"
        onActionButtonClick={handleDelete}
      />
    </>
  );
}
