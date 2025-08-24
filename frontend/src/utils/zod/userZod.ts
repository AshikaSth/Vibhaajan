import { z } from "zod";

export const LoginFormSchema = z.object({
  email: z
    .string()
    .email({ message: "Please enter a valid email address" })
    .min(1, { message: "Email is required" }),
  password: z
    .string()
    .min(1, { message: "Password is required" }),
});
export type LoginFormData = z.infer<typeof LoginFormSchema>;

export const RegisterFormSchema = z.object({
  username: z
    .string()
    .min(3, { message: "Username must be at least 3 characters long" })
    .max(20, { message: "Username cannot exceed 20 characters" })
    .min(1, { message: "Username is required" }),
  email: z
    .string()
    .email({ message: "Please enter a valid email address" })
    .min(1, { message: "Email is required" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters long" }) // Increased minimum length for better security
      .regex(/[A-Z]/, {
        message: "Password must contain at least one uppercase letter",
      })
      .regex(/[a-z]/, {
        message: "Password must contain at least one lowercase letter",
      })
      .regex(/[0-9]/, { message: "Password must contain at least one number" })
      .regex(/[^A-Za-z0-9]/, {
        message: "Password must contain at least one special character",
      })
      .min(1, { message: "Password is required" }), 
    confirmPassword: z
      .string()
      .min(1, { message: "Confirm Password is required" }), 
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterFormData = z.infer<typeof RegisterFormSchema>;



export const UserProfileSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters.")
    .max(150, "Username cannot exceed 150 characters."),
  email: z
    .string()
    .email("Invalid email address."),
  first_name: z
    .string()
    .max(30, "First name cannot exceed 30 characters.")
    .optional()
    .nullable()
    .or(z.literal("")),
  last_name: z
    .string()
    .max(150, "Last name cannot exceed 150 characters.")
    .optional()
    .nullable()
    .or(z.literal("")),
  phone_number: z
    .string()
    .min(10, "Phone number must be at least 10 digits.")
    .max(15, "Phone number cannot exceed 15 digits.")
    .optional()
    .nullable()
    .or(z.literal("")),
  avatar: z.instanceof(File).nullable().optional(),
});

export type UserProfileData = z.infer<typeof UserProfileSchema>;

export const RequestPasswordResetSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

export const ResetPasswordConfirmSchema = z.object({
  new_password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter.")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter.")
    .regex(/[0-9]/, "Password must contain at least one number.")
    .regex(/[^a-zA-Z0-9]/, "Password must contain at least one special character."),
  re_new_password: z.string(), 
}).refine((data) => data.new_password === data.re_new_password, {
  message: "Passwords do not match.",
  path: ["re_new_password"], 
});