"use client";

import React, { useState } from "react";
import FormDialog from "../FormDialog";
import { toast } from "sonner";
import { CreateGroupFormSchema } from "@/utils/zod/groupZod";
import { createGroup, updateGroup } from "@/utils/api/groups";
import { Edit } from "lucide-react";
import { ErrorDialog } from "../ErrorDialog";
const groupFieldsConfig = [
  {
    name: "name",
    label: "Group Name",
    type: "text",
    placeholder: "e.g., Weekend Trip",
  },
  {
    name: "avatar",
    label: "Avatar",
    type: "file",
    placeholder: "Browse",
  },
];

interface CreateGroupFormProps {
  onGroupCreated: () => void;
  defaultValues?: { name: string; avatar: File | null };
  isEdit?: boolean;
  groupId?: string;
}

export default function CreateGroupForm({
  onGroupCreated,
  defaultValues = { name: "", avatar: null },
  isEdit = false,
  groupId,
}: CreateGroupFormProps) {
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleCreateGroup = async (formData: any) => {
    
    console.log("Form data submitted:", formData);
    try {
      if (isEdit && groupId) {
        await updateGroup(groupId, formData);
      } else {
      await createGroup(formData);
      }
      onGroupCreated();
    } catch (err :any) {

    let errorMessage = "An unexpected error occurred while creating the group.";

    if (err.response?.data) {
      const data = err.response.data;

      if (typeof data.detail === "string") {
        // Detect Postgres duplicate key message and make it readable
        if (data.detail.includes("duplicate key value") && data.detail.includes("unique_name_per_user")) {
          // Extract the name from inside the parentheses if you want
          const match = data.detail.match(/\(name,.*\)=\(([^,]+),/);
          const duplicateName = match?.[1] || "this name";
          errorMessage = `A group named "${duplicateName}" already exists for your account. Please choose a different name.`;
        } else {
          errorMessage = data.detail;
        }
      } else if (data.name && Array.isArray(data.name) && data.name.length > 0) {
        // Django field validation errors
        errorMessage = `Name: ${data.name[0]}`;
      } else if (typeof data === "string") {
        errorMessage = data;
      } else {
        errorMessage = JSON.stringify(data);
      }
    } else if (err.message) {
      errorMessage = err.message;
    }

    setErrorMessage(errorMessage);
    setErrorDialogOpen(true);
    }
  };

  const handleCancel = () => {
    console.log("Group creation cancelled.");
    toast.info("Group creation cancelled.");
  };

  return (
    <>
    <FormDialog
       dialogTitle={isEdit ? "Edit Group"  : "Create New Group"}
      triggerButtonText={isEdit ? <Edit size={20} />: "+ Create Group"}
      submitButtonText={isEdit ? "Update" : "Create"}
      cancelButtonText="Cancel"
      formSchema={CreateGroupFormSchema}
      fieldsConfig={groupFieldsConfig}
      onSubmit={handleCreateGroup}
      onCancel={handleCancel}
      defaultValues={{ name: "", avatar: null }}
      children
    />

     <ErrorDialog
        isOpen={errorDialogOpen}
        onClose={() => setErrorDialogOpen(false)}
        title="Error Creating Group"
        message={errorMessage}
      />

    </>
  );
}
