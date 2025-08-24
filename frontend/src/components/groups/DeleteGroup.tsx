import { useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { toast } from "sonner";
import { deleteGroup } from "@/utils/api/groups";
import { ErrorDialog } from "@/components/ErrorDialog";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
type DeleteGroupProps = {
  groupId: string;
  onGroupDeleted: () => void;
};
export default function DeleteGroup({
  groupId,
  onGroupDeleted,
}: DeleteGroupProps) {
  const [errorDialogMessage, setErrorDialogMessage] = useState("");
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const router = useRouter();
  const handleCloseErrorDialog = () => {
    setShowErrorDialog(false);
  };

  const handleDelete = async () => {
    try {
      await deleteGroup(groupId);
      toast.success("Group deleted successfully!");
      setIsDialogOpen(false);
      onGroupDeleted();
      router.push("/dashboard/groups");
    } catch (error: any) {
      console.error("Delete group failed:", error);
      setErrorDialogMessage(
        error?.response?.data?.error ||
          error?.response?.data?.detail || 
          error.message ||
          "Unexpected error."
      );
      setShowErrorDialog(true);
      toast.error("Something went wrong while deleting the group.");
    }
  };

  return (
    <>
      <Button
        variant="destructive"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDialogOpen(true);
        }}
      >
        <Trash2 size={20} />
      </Button>

      <ConfirmDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        title="Delete Group?"
        description="This action is permanent and cannot be undone. Are you sure you want to proceed?"
        confirmButtonText="Yes, delete"
        cancelButtonText="Cancel"
        onConfirm={handleDelete}
      />

      <ErrorDialog
        isOpen={showErrorDialog}
        onClose={handleCloseErrorDialog}
        title="Group Deletion Failed"
        message={errorDialogMessage}
        actionButtonText="Try Again"
        onActionButtonClick={handleDelete}
      />
    </>
  );
}
