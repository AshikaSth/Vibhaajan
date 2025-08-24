"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ErrorDialog } from "../ErrorDialog";
import { useState } from "react";
import {
  LoginFormData,
  LoginFormSchema,
} from "@/utils/zod/userZod";
import { loginUser } from "@/utils/api/auth";
import { toast } from "sonner";
import { LoginDialogProps } from "@/types/users";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

export function LoginDialog({
  onLoginSuccess,
  isOpen,
  onOpenChange,
}: LoginDialogProps) {
  const router = useRouter();
  const pathname = usePathname();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }, 
  } = useForm<LoginFormData>({
    resolver: zodResolver(LoginFormSchema),
  });
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorDialogMessage, setErrorDialogMessage] = useState("");
  const searchParams = useSearchParams();
  const inviteToken = searchParams.get("invite");

  const handleCloseErrorDialog = () => {
    setShowErrorDialog(false);
  };

  const onSubmit = async (data: LoginFormData) => {
    try {
      console.log("Submitting login with:", data);
      const response = await loginUser(data.email, data.password);
      toast.success("User logged in successfully");
      console.log("Login response:", response);
      
      onOpenChange(false);
      onLoginSuccess(response.data);

      const isInvitePage = pathname.startsWith('/invite/') || pathname.startsWith('/invites/');
      
      if (inviteToken) {
        console.log("Redirecting to invite page with token:", inviteToken);
        router.push(`/invites/${inviteToken}?just_logged_in=true`);
      } else if (isInvitePage) {
        console.log("Refreshing invite page after login");
        router.push(`${pathname}?just_logged_in=true`);
      } else {
        console.log("Redirecting to dashboard");
        router.push("/dashboard");
      }
    } catch (err: any) {
      console.error("Login error details:", {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
      });

      let errorMessage = "An unexpected error occurred during login.";

      if (err.response && err.response.data) {
        if (err.response.data.email) {
          errorMessage = `Email: ${err.response.data.email[0]}`;
        } else if (err.response.data.password) {
          errorMessage = `Password: ${err.response.data.password[0]}`;
        } else if (err.response.data.detail) {
          errorMessage = err.response.data.detail;
        } else if (typeof err.response.data === "string") {
          errorMessage = err.response.data;
        } else {
          errorMessage = JSON.stringify(err.response.data);
        }
      } else if (err.message) {
        errorMessage = err.message; 
      }
      
      setErrorDialogMessage(errorMessage);
      setShowErrorDialog(true);
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleSubmit(onSubmit)}>
            <DialogHeader>
              <DialogTitle>Login</DialogTitle>
              <DialogDescription>Log in to your account</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" {...register("email")} />
                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email.message}</p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  {...register("password")}
                />
                {errors.password && (
                  <p className="text-sm text-red-500">
                    {errors.password.message}
                  </p>
                )}
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button
                  variant="outline"
                  className="border-purple-300 text-purple-700"
                  type="button"
                >
                  Cancel
                </Button>
              </DialogClose>
              <Button
                className="bg-purple-600 hover:bg-purple-700"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Logging in..." : "Login"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ErrorDialog
        isOpen={showErrorDialog}
        onClose={handleCloseErrorDialog}
        title="Login Error"
        message={errorDialogMessage}
        actionButtonText="Try Again"
        onActionButtonClick={() => {
          handleCloseErrorDialog();
        }}
      />
    </>
  );
}