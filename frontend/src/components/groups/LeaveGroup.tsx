import { useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { toast } from "sonner";
import { deleteGroup, leaveGroup } from "@/utils/api/groups";
import { ErrorDialog } from "@/components/ErrorDialog";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
type LeaveGroupProps = {
  groupId: string;
  onGroupLeft: () => void;
};
export default function LeaveGroup({
  groupId,
  onGroupLeft,
}: LeaveGroupProps) {
  const [errorDialogMessage, setErrorDialogMessage] = useState("");
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const router = useRouter();
  const handleCloseErrorDialog = () => {
    setShowErrorDialog(false);
  };

  const handleLeaveGroup = async () => {
    try {
      await leaveGroup(groupId);
      toast.success("You have left the group successfully!");
      setIsDialogOpen(false);
      onGroupLeft();
      router.push("/dashboard");
    } catch (error: any) {
      console.error("Leave group failed:", error);
      const errorMessage =
        error?.response?.data?.error ||
          error?.response?.data?.detail || 
          error.message ||
          "Unexpected error."
      
      setErrorDialogMessage(errorMessage);
      setShowErrorDialog(true);
      toast.error(errorMessage);
    }
  };

  return (
    <>
      <button
        
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDialogOpen(true);
        }}
      >
        Leave Group
      </button>

      <ConfirmDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        title="Leave Group?"
        description="This action is permanent and cannot be undone. Are you sure you want to proceed?"
        confirmButtonText="Yes, leave"
        cancelButtonText="Cancel"
        onConfirm={handleLeaveGroup}
      />

      <ErrorDialog
        isOpen={showErrorDialog}
        onClose={handleCloseErrorDialog}
        title="Action Failed"
        message={errorDialogMessage}
        actionButtonText="Try Again"
        onActionButtonClick={handleLeaveGroup}
      />
    </>
  );
}
