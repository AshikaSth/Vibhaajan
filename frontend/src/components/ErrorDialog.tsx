"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import React, { JSX } from "react";
interface ErrorDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message: string;
  actionButtonText?: string;
  onActionButtonClick?: () => void;
}

export function ErrorDialog({
  isOpen,
  onClose,
  title = "Error",
  message,
  actionButtonText,
  onActionButtonClick,
}: ErrorDialogProps): JSX.Element {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-red-600">{title}</DialogTitle>
          <DialogDescription>{message}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          {actionButtonText && onActionButtonClick ? (
            <Button className="bg-purple-300 text-white" onClick={onActionButtonClick}>{actionButtonText}</Button>
          ) : (
            <DialogClose asChild>
              <Button className="border-purple-300 text-purple-700" onClick={onClose}>Close</Button>
            </DialogClose>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
