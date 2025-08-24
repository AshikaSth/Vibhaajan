"use client";

import { useState } from "react";
import { RegisterDialog } from "@/components/users/RegisterDialog";
import { LoginDialog } from "@/components/users/LoginDialog";
import { Button } from "@/components/ui/button";
import {
  ShareIcon,
  ArrowRightOnRectangleIcon,
  UserPlusIcon,
} from "@heroicons/react/24/outline";
export function AuthButtons() {
  const [isRegisterDialogOpen, setIsRegisterDialogOpen] = useState(false);
  const [isLoginDialogOpen, setIsLoginDialogOpen] = useState(false);

  const handleRegisterSuccess = () => {
    setIsRegisterDialogOpen(false);
    setIsLoginDialogOpen(true);
  };
  const handleLoginSuccess = (userData: any) => {
    setIsLoginDialogOpen(false);
  };

  return (
    <div className="flex gap-3 items-center">
      <Button
        variant="outline"
        onClick={() => setIsLoginDialogOpen(true)}
        className="flex items-center gap-2 border-purple-300 text-purple-700 hover:bg-purple-50"
      >
        <ArrowRightOnRectangleIcon className="h-5 w-5" />
        <span>Login</span>
      </Button>

      <LoginDialog
        isOpen={isLoginDialogOpen}
        onOpenChange={setIsLoginDialogOpen}
        onLoginSuccess={handleLoginSuccess}
      />

      <Button
        onClick={() => setIsRegisterDialogOpen(true)}
        className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white shadow-sm"
      >
        <UserPlusIcon className="h-5 w-5" />
        <span>Register</span>
      </Button>

      <RegisterDialog
        isOpen={isRegisterDialogOpen}
        onOpenChange={setIsRegisterDialogOpen}
        onRegisterSuccess={handleRegisterSuccess}
      />
    </div>
  );
}
