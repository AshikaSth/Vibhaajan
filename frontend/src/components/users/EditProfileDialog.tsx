"use client";

import React, { useState, useEffect } from "react";

import { UserProfileSchema } from "@/utils/zod/userZod";
import { toast } from "sonner";
import FormDialog from "../FormDialog";
import { getUser, updateUserProfile } from "@/utils/api/auth";
import { Button } from "@/components/ui/button";

const userProfileFieldsConfig = [
  {
    name: "username",
    label: "Username",
    type: "text",
    placeholder: "Your unique username",
  },
  {
    name: "email",
    label: "Email Address",
    type: "email",
    placeholder: "your.email@example.com",
  },
  {
    name: "first_name",
    label: "First Name",
    type: "text",
    placeholder: "John",
  },
  { name: "last_name", label: "Last Name", type: "text", placeholder: "Doe" },
  {
    name: "phone_number",
    label: "Phone Number",
    type: "text",
    placeholder: "e.g., +97798XXXXXXXX",
  },
  {
    name: "avatar",
    label: "Profile Picture",
    type: "file",
    placeholder: "Upload your avatar",
  },
];

export default function UserProfileEditForm() {
  const [loading, setLoading] = useState(true);
  const [initialProfileData, setInitialProfileData] = useState({});

  useEffect(() => {
    async function loadProfileData() {
      try {
        setLoading(true);
        const data = await getUser();
        setInitialProfileData(data);
      } catch (error) {
        console.error("Error loading user profile:", error);
        toast.error("Failed to load your profile data.");
      } finally {
        setLoading(false);
      }
    }
    loadProfileData();
  }, []);

  const handleEditProfile = async (data: any) => {
    console.log("Attempting to update profile with: ", data);
    const formData = new FormData();
    if (data.avatar instanceof File) {
      formData.append("avatar", data.avatar);
    }
    formData.append("first_name", data.first_name);
    formData.append("last_name", data.last_name);
    formData.append("phone_number", data.phone_number);
    formData.append("username", data.username);
    formData.append("email", data.email);

    await updateUserProfile(data);
  };
  const handleCancel = () => {
    console.log("User profile edit cancelled.");
    toast.info("Profile edit cancelled.");
  };

  if (loading) {
    return <Button disabled>Loading Profile...</Button>; 
  }

  return (
    <FormDialog
      dialogTitle="Edit Your Profile"
      triggerButtonText="Edit Profile"
      submitButtonText="Save Changes"
      cancelButtonText="Cancel"
      formSchema={UserProfileSchema}
      fieldsConfig={userProfileFieldsConfig}
      onSubmit={handleEditProfile}
      onCancel={handleCancel}
      defaultValues={initialProfileData} children={undefined}    />
  );
}
