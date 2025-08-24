"use client";

import { useEffect, useState } from "react";
import { createInviteURL } from "@/utils/api/invite";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogOverlay,
} from "@radix-ui/react-alert-dialog";
import { GroupData, GenerateInviteLinkResponse } from "@/types/groups";

interface GenerateInviteLinkProps {
  group: GroupData;
}

export default function GenerateInviteLink({ group }: GenerateInviteLinkProps) {
  const [inviteURL, setInviteURL] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) {
      (async () => {
        try {
          const response: GenerateInviteLinkResponse = await createInviteURL(
            group.id
          );
          setInviteURL(response.invite_url);
          setIsCopied(false);
        } catch (error) {
          console.error("Failed to generate invite link:", error);
          setInviteURL("Failed to generate invite link");
        }
      })();
    }
  }, [open, group.id]);

  const handleCopy = () => {
    if (inviteURL) {
      navigator.clipboard.writeText(inviteURL);
      setIsCopied(true);
    }
  };

  useEffect(() => {
    if (isCopied) {
      const timer = setTimeout(() => setIsCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isCopied]);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="outline" >Generate Invite Link</Button>
      </AlertDialogTrigger>

      <AlertDialogOverlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40" />

      <AlertDialogContent
        className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 
               inline-block bg-white rounded-lg border p-6 shadow-xl space-y-4"
      >
        <AlertDialogTitle className="text-xl font-semibold text-gray-900">
          Group Invite Link
        </AlertDialogTitle>

        <AlertDialogDescription className="text-sm text-gray-600">
          Share this link with others to invite them to{" "}
          <strong className="text-gray-800">{group.name}</strong>.
        </AlertDialogDescription>

        <div className="p-3 rounded-md border text-sm break-all bg-gray-50 text-gray-800">
          {inviteURL}
        </div>

        <div className="flex justify-end space-x-2">
          <Button variant="secondary" onClick={handleCopy}>
            {isCopied ? "Copied!" : "Copy Invite Link"}
          </Button>
          <AlertDialogCancel asChild>
            <Button variant="ghost">Cancel</Button>
          </AlertDialogCancel>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
