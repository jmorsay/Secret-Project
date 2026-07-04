import { Role, VerificationStatus } from "@prisma/client";
import { z } from "zod";

const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  password: z.string().min(12).max(128),
  role: z.enum([Role.PROFESSIONAL, Role.RECRUITER, Role.EMPLOYER]).default(Role.PROFESSIONAL)
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(128),
  otp: z.string().regex(/^\d{6}$/).optional().or(z.literal(""))
});

export const passwordResetRequestSchema = z.object({
  email: z.string().trim().email().max(255)
});

export const passwordResetConfirmSchema = z.object({
  email: z.string().trim().email().max(255),
  token: z.string().min(24).max(128),
  password: z.string().min(12).max(128)
});

export const emailVerifySchema = z.object({
  email: z.string().trim().email().max(255),
  token: z.string().min(24).max(128)
});

export const twoFactorVerifySchema = z.object({
  token: z.string().regex(/^\d{6}$/)
});

export const profileSchema = z.object({
  name: optionalText(120),
  headline: optionalText(160),
  bio: optionalText(2000),
  country: optionalText(80),
  city: optionalText(80),
  profilePhotoUrl: z.string().url().max(500).optional().or(z.literal("")),
  citizenshipDeclarations: z.array(z.string().trim().min(1).max(80)).max(12).default([]),
  workAuthorizations: z.array(z.string().trim().min(1).max(120)).max(40).default([]),
  workAuthorization: optionalText(4000),
  skills: z.array(z.string().trim().min(1).max(60)).max(30).default([]),
  education: z
    .array(
      z.object({
        school: z.string().trim().min(1).max(160),
        degree: optionalText(120),
        field: optionalText(120),
        description: optionalText(1000)
      })
    )
    .max(12)
    .default([]),
  experience: z
    .array(
      z.object({
        company: z.string().trim().min(1).max(160),
        title: z.string().trim().min(1).max(160),
        location: optionalText(120),
        current: z.boolean().default(false),
        description: optionalText(1200)
      })
    )
    .max(20)
    .default([])
});

export const identityVerificationSchema = z.object({
  citizenshipCountry: z.string().trim().min(2).max(80)
});

export const postSchema = z.object({
  body: z.string().trim().min(1).max(3000),
  visibility: z.enum(["PUBLIC", "CONNECTIONS", "PRIVATE"]).default("PUBLIC")
});

export const commentSchema = z.object({
  postId: z.string().cuid(),
  body: z.string().trim().min(1).max(1200)
});

export const postReactionSchema = z.object({
  postId: z.string().cuid(),
  action: z.enum(["like", "unlike", "share"]),
  note: optionalText(500)
});

export const connectionSchema = z.object({
  targetUserId: z.string().cuid(),
  action: z.enum(["connect", "accept", "reject", "follow", "unfollow"])
});

export const messageSchema = z.object({
  recipientIds: z.array(z.string().cuid()).min(1).max(20).optional(),
  threadId: z.string().cuid().optional(),
  body: z.string().trim().min(1).max(4000)
});

export const companySchema = z.object({
  name: z.string().trim().min(2).max(160),
  website: z.string().url().max(300).optional().or(z.literal("")),
  description: optionalText(3000),
  headquartersCountry: optionalText(80)
});

export const companyVerifySchema = z.object({
  companyId: z.string().cuid(),
  action: z.enum(["submit", "approve", "reject"])
});

export const jobSchema = z.object({
  companyId: z.string().cuid(),
  title: z.string().trim().min(2).max(180),
  description: z.string().trim().min(20).max(10000),
  country: optionalText(80),
  city: optionalText(80),
  jobType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "TEMPORARY"]).default("FULL_TIME"),
  workplaceType: z.enum(["ONSITE", "HYBRID", "REMOTE"]).default("HYBRID"),
  visaSponsorship: z.boolean().default(false),
  workAuthorizationNote: optionalText(500),
  salaryMin: z.coerce.number().int().positive().optional(),
  salaryMax: z.coerce.number().int().positive().optional(),
  skills: z.array(z.string().trim().min(1).max(60)).max(30).default([])
});

export const jobActionSchema = z.object({
  jobId: z.string().cuid(),
  action: z.enum(["apply", "save", "unsave", "withdraw"]),
  coverLetter: optionalText(4000)
});

export const searchQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  type: z.enum(["users", "jobs", "companies", "all"]).default("all"),
  citizenship: z.string().trim().max(80).optional(),
  skills: z.string().trim().max(300).optional(),
  country: z.string().trim().max(80).optional(),
  verificationStatus: z.nativeEnum(VerificationStatus).optional()
});

export const adminActionSchema = z.object({
  action: z.enum(["suspendUser", "activateUser", "moderateReport", "reviewIdentity"]),
  userId: z.string().cuid().optional(),
  reportId: z.string().cuid().optional(),
  verificationId: z.string().cuid().optional(),
  decision: z.enum(["VERIFIED", "REJECTED"]).optional(),
  reason: optionalText(1000)
});
