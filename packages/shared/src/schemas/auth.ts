import { z } from "zod";

import { UserRole } from "../enums";

export const BUSINESS_CATEGORIES = [
  "Coffee shop",
  "Bakery & brunch",
  "Restaurant",
  "Bookshop",
  "Florist",
  "Beauty & wellness",
  "Fashion & retail",
  "Fitness",
  "Other",
] as const;

export const CREATOR_NICHES = [
  "Food & Drink",
  "Lifestyle",
  "Beauty",
  "Fashion",
  "Fitness",
  "Travel",
  "Books",
] as const;

export const CREATOR_PLATFORMS = ["Instagram", "TikTok", "YouTube", "Facebook"] as const;

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));
const password = z.string().min(8, "Password must be at least 8 characters").max(200);
const fullName = z.string().trim().min(2, "Enter your full name").max(120);

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});
export type LoginInput = z.infer<typeof loginSchema>;

const businessSignUpSchema = z.object({
  role: z.literal(UserRole.BUSINESS),
  fullName,
  email,
  password,
  businessName: z.string().trim().min(2, "Enter your business name").max(120),
  category: z.enum(BUSINESS_CATEGORIES),
  invitationToken: z.string().min(20).max(200).optional(),
});

const creatorSignUpSchema = z.object({
  role: z.literal(UserRole.CREATOR),
  fullName,
  email,
  password,
  displayName: z.string().trim().min(2, "Enter a display name").max(60),
  location: z.string().trim().max(120).default(""),
  niches: z.array(z.enum(CREATOR_NICHES)).min(1, "Pick at least one niche"),
  platforms: z.array(z.enum(CREATOR_PLATFORMS)).min(1, "Pick at least one platform"),
});

export const signUpSchema = z.discriminatedUnion("role", [businessSignUpSchema, creatorSignUpSchema]);
export type SignUpInput = z.infer<typeof signUpSchema>;

const userRole = z.enum([UserRole.BUSINESS, UserRole.CREATOR]);

export const sessionUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  fullName: z.string(),
  role: userRole,
  business: z
    .object({ id: z.string(), name: z.string(), category: z.string(), planType: z.string() })
    .nullable(),
  creator: z.object({ id: z.string(), displayName: z.string(), planType: z.string() }).nullable(),
});
export type SessionUser = z.infer<typeof sessionUserSchema>;

export const meResponseSchema = z.object({ user: sessionUserSchema });

export const authResponseSchema = z.object({ token: z.string(), user: sessionUserSchema });
export type AuthResponse = z.infer<typeof authResponseSchema>;

export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    fields: z.record(z.string(), z.string()).optional(),
  }),
});
