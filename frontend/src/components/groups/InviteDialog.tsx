"use client";

import { useState } from "react";
import { z } from "zod";
import FormDialog from "../FormDialog";
import { sendInvite } from "@/utils/api/invite";
import { InviteDialogProps } from "@/types/groups";

export const InviteFormSchema = z.object({
  emails: z.string().optional(),
});

const inviteFieldsConfig = [
  {
    name: "emails",
    label: "Invitee Email(s)",
    type: "textarea",
    placeholder: "example1@email.com, example2@email.com",
    description: "Enter one or more emails, separated by commas or newlines.",
  },
];

export default function InviteDialog({ group }: InviteDialogProps) {
  const [inviteURLs, setInviteURLs] = useState<string[]>([]);

  const handleSubmit = async (formData: FormData) => {
    const emailsRaw = formData.get("emails")?.toString().trim() || "";
    const emails = emailsRaw
      .split(/[\s,]+/)
      .map((email) => email.trim())
      .filter((email) => email.length > 0);

    try {
      if (emails.length > 0) {
        const response = await sendInvite(group.id, emails);
        setInviteURLs(response.invite_urls || []);
      } else {
        console.warn("No valid emails provided.");
      }
    } catch (error) {
      console.error("Invite failed:", error);
    }
  };

  const handleCancel = () => {
    setInviteURLs([]);
  };

  return (
    <div className="space-y-4 max-w-md">
      <FormDialog
        dialogTitle="Send Group Invite"
        triggerButtonText="Invite Member"
        submitButtonText="Send Invite"
        cancelButtonText="Cancel"
        formSchema={InviteFormSchema}
        fieldsConfig={inviteFieldsConfig}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      >
        <div className="text-sm text-muted-foreground">
          You can add multiple emails separated by commas or new lines.
        </div>
      </FormDialog>
    </div>
  );
}
