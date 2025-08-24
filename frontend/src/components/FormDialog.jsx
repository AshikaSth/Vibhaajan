"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { ErrorDialog } from "./ErrorDialog";

const formatErrorMessage = (error) => {
  let message = "An unexpected error occurred. Please try again.";

  if (error.response && error.response.data) {
    const errorData = error.response.data;
    if (typeof errorData === "string") {
      message = errorData;
    } else if (typeof errorData === "object") {
      let formattedErrors = [];
      for (const key in errorData) {
        if (errorData.hasOwnProperty(key)) {
          const errorValue = errorData[key];
          if (Array.isArray(errorValue)) {
            formattedErrors.push(`${key}: ${errorValue.join(", ")}`);
          } else if (typeof errorValue === "string") {
            formattedErrors.push(`${key}: ${errorValue}`);
          } else if (typeof errorData.detail === "string") {
            // Check for a top-level 'detail' field
            formattedErrors.push(errorData.detail);
          }
        }
      }
      if (formattedErrors.length > 0) {
        message = formattedErrors.join("\n");
      }
    }
  } else if (error.message) {
    message = error.message;
  }
  return message;
};
export default function FormDialog({
  dialogTitle,
  triggerButtonText,
  submitButtonText,
  cancelButtonText,
  formSchema,
  fieldsConfig,
  onSubmit,
  onCancel,
  defaultValues = {},
  children,
}) {
  const [open, setOpen] = useState(false);
  const [isErrorDialogOpen, setIsErrorDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const sanitizedDefaults = Object.fromEntries(
    Object.entries(defaultValues).map(([key, value]) => [key, value ?? ""])
  );
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: sanitizedDefaults,
    mode: "onChange",
  });

  useEffect(() => {
    if (Object.keys(defaultValues).length > 0) {
      form.reset(
        Object.fromEntries(
          Object.entries(defaultValues).map(([key, value]) => [
            key,
            value ?? "",
          ])
        )
      );
    }
  }, [defaultValues, form]);

  const handleSubmit = async (data) => {
    const formData = new FormData();
    for (const key in data) {
      if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    }
    try {
      await onSubmit(formData);
      setOpen(false);
      form.reset(sanitizedDefaults);
      toast.success(`${dialogTitle} submitted successfully!`);
    } catch (error) {
      console.error("Form submission error:", error);
      setErrorMessage(formatErrorMessage(error));
      setIsErrorDialogOpen(true);
    }
  };

  const handleCancelClick = () => {
    setOpen(false);
    form.reset(sanitizedDefaults);
    if (onCancel) {
      onCancel();
    }
  };

  const handleErrorDialogClose = () => {
    setIsErrorDialogOpen(false);
    setErrorMessage("");
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="bg-purple-700 text-white">
            {triggerButtonText}
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className="grid gap-4 py-4"
              encType="multipart/form-data"
            >
              {fieldsConfig?.map((field) => (
                <FormField
                  key={field.name}
                  control={form.control}
                  name={field.name}
                  render={({ field: formField }) => (
                    <FormItem>
                      <FormLabel>{field.label}</FormLabel>
                      <FormControl>
                        {field.type === "textarea" ? (
                          <textarea
                            {...formField}
                            placeholder={field.placeholder}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 min-h-[80px]"
                          />
                        ) : field.type === "select" ? (
                          <Select
                            value={formField.value ?? ""}
                            onValueChange={formField.onChange}
                          >
                            <SelectTrigger>
                              <SelectValue
                                placeholder={
                                  field.placeholder || `Select a ${field.label}`
                                }
                              />
                            </SelectTrigger>
                            <SelectContent>
                              {field.options?.map((option) => (
                                <SelectItem
                                  key={String(option.value)}
                                  value={String(option.value)}
                                >
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : field.type === "file" ? (
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              formField.onChange(e.target.files?.[0]);
                            }}
                          />
                        ) : (
                          <Input
                            {...formField}
                            type={field.type}
                            step="0.01"
                            placeholder={field.placeholder}
                            value={
                              formField.value === undefined ||
                              formField.value === null
                                ? ""
                                : String(formField.value)
                            }
                          />
                        )}
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
              {children}
              <DialogFooter className="mt-4">
                <Button
                  type="button"
                  className="border-purple-300 text-purple-700"
                  variant="outline"
                  onClick={handleCancelClick}
                >
                  {cancelButtonText}
                </Button>
                <Button
                  className="bg-purple-700 text-white"
                  type="submit"
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting
                    ? "Submitting..."
                    : submitButtonText}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      <ErrorDialog
        isOpen={isErrorDialogOpen}
        onClose={handleErrorDialogClose}
        title="Submission Error"
        message={errorMessage}
      />
    </>
  );
}
