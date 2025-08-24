"use client";

import { getUser } from "@/utils/api/auth";
import { useEffect, useState } from "react";
import { ErrorDialog } from "@/components/ErrorDialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Loader2 } from "lucide-react";
import UserProfileEditForm from "@/components/users/EditProfileDialog";
import DeleteAccountButton from "@/components/users/DeleteAccountButton";
import { UserData } from "@/types/users";

export default function Profile() {
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorDialogMessage, setErrorDialogMessage] = useState("");
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleCloseErrorDialog = () => setShowErrorDialog(false);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const userData = await getUser();
        if (!userData || Object.keys(userData).length === 0) {
          throw new Error("No user data returned from API");
        }
        setUser(userData as UserData);
        setError(null);
        setShowErrorDialog(false);
        setErrorDialogMessage("");
      } catch (err: any) {
        const userFacingError = "Failed to load profile data.";
        setError(userFacingError);
        setErrorDialogMessage(
          err.response?.data?.detail || err.message || userFacingError
        );
        setShowErrorDialog(true);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="animate-spin w-6 h-6 text-muted-foreground" />
      </div>
    );
  }

  if (!user && !loading && !error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <h1>No user data found. Please log in.</h1>
      </div>
    );
  }

  return (
    <>
      <div className="p-6 max-w-lg mx-auto space-y-6">
        {/* Profile Card */}
        <Card className="shadow-sm">
          <CardHeader className="flex flex-col items-center text-center space-y-3">
            <Avatar className="h-20 w-20">
              <AvatarImage src={user?.avatar_url} alt="User avatar" />
              <AvatarFallback>
                {user?.username?.slice(0, 2).toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-xl font-semibold">
                {user?.first_name} {user?.last_name}
              </h2>
              <p className="text-muted-foreground text-sm">@{user?.username}</p>
              <p className="text-muted-foreground text-sm">{user?.email}</p>
            </div>
            <UserProfileEditForm />
          </CardHeader>

          <Separator />

          <CardContent className="space-y-3 pt-4 text-sm">
            <div className="flex justify-between">
              <span className="font-medium">Phone</span>
              <span>{user?.phone_number || "N/A"}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Joined</span>
              <span>{user?.date_joined || "N/A"}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Last Updated</span>
              <span>{user?.updated_at || "N/A"}</span>
            </div>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card className="shadow-sm border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-700 text-sm">Danger Zone</CardTitle>
          </CardHeader>
          <CardContent>
            <DeleteAccountButton />
          </CardContent>
        </Card>
      </div>

      <ErrorDialog
        isOpen={showErrorDialog}
        onClose={handleCloseErrorDialog}
        title="Error Loading Profile"
        message={errorDialogMessage}
        actionButtonText="Try Again"
        onActionButtonClick={handleCloseErrorDialog}
      />
    </>
  );
}
