"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RegisterFormSchema, RegisterFormData } from "@/utils/zod/userZod";
import { registerUser } from "@/utils/api/auth";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { ErrorDialog } from "../ErrorDialog";
import { RegisterDialogProps } from "@/types/users";

export function RegisterDialog({
  onRegisterSuccess,
  isOpen,
  onOpenChange,
}: RegisterDialogProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(RegisterFormSchema),
  });
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorDialogMessage, setErrorDialogMessage] = useState("");

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await registerUser(data.email, data.username, data.password);
      toast.success("User created successfully");
      reset();
      onOpenChange(false);
      onRegisterSuccess();
    } catch (err: any) {
      console.error("Registration error:", err);

      let errorMessage = "An unexpected error occured during registration.";

      if (err.response && err.response.data) {
        if (err.response.data.email) {
          errorMessage = `Email: ${err.response.data.email[0]}`;
        } else if (err.response.data.username) {
          errorMessage = `Username: ${err.response.data.username[0]}`;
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

  const handleCloseErrorDialog = () => {
    setShowErrorDialog(false);
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        {/* <DialogTrigger asChild>
        <Button variant="outline">Register</Button>
      </DialogTrigger> */}
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleSubmit(onSubmit)}>
            <DialogHeader>
              <DialogTitle>Register</DialogTitle>
              <DialogDescription>Create an account</DialogDescription>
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
                <Label htmlFor="username">Username</Label>
                <Input id="username" type="text" {...register("username")} />
                {errors.username && (
                  <p className="text-sm text-red-500">
                    {errors.username.message}
                  </p>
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
              <div className="grid gap-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  {...register("confirmPassword")}
                />
                {errors.confirmPassword && (
                  <p className="text-sm text-red-500">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button
                  variant="outline"
                  className="border-purple-300 text-purple-700"
                >
                  Cancel
                </Button>
              </DialogClose>
              <Button
                className="bg-purple-600 hover:bg-purple-700"
                type="submit"
              >
                Register
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ErrorDialog
        isOpen={showErrorDialog}
        onClose={handleCloseErrorDialog}
        title="Registration Error"
        message={errorDialogMessage}
        actionButtonText="Try Again"
        onActionButtonClick={() => {
          handleCloseErrorDialog();
          reset();
        }}
      />
    </>
  );
}
