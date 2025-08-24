"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShareIcon,
  ArrowRightOnRectangleIcon,
  UserPlusIcon,
} from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/button";
import { LoginDialog } from "@/components/users/LoginDialog";
import { RegisterDialog } from "@/components/users/RegisterDialog";

export default function PublicNavbar() {
  const [isRegisterDialogOpen, setIsRegisterDialogOpen] = useState(false);
  const [isLoginDialogOpen, setIsLoginDialogOpen] = useState(false);

  const handleRegisterSuccess = () => {
    setIsRegisterDialogOpen(false);
    setIsLoginDialogOpen(true);
  };

  const handleLoginSuccess = () => {
    setIsLoginDialogOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-white border-b shadow-md">
      <div className="container mx-auto flex justify-between items-center px-4 py-3">
        {/* Logo */}
        <div className="flex items-center space-x-2">
          <Link
            href="/"
            className="flex items-center space-x-2 hover:opacity-80 transition-opacity"
          >
            <ShareIcon className="h-7 w-7 text-purple-700 animate-bounce-slow" />
            <span className="font-bold text-2xl text-purple-700">
              Vibhaajan
            </span>
          </Link>
        </div>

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
      </div>
    </nav>
  );
}
