// we will be using zod for validation -- request data at runtime as typescript 
// wont be able to validate the data at compile time sent by the client
import { z } from "zod";



export const phone = z.string().regex(/^\+[1-9][0-9]{7,14}$/, "Use international format, e.g. +919876543210");
const role = z.enum(["employee", "hr_admin", "op_admin", "doctor"]);
export const createUserSchema = z.object({
    phone: phone,
    role: role,
    employerId: z.uuid().optional(),
});

export const updateUserSchema = z.object({
    phone: phone.optional(),
    role: role.optional(),
    employerId: z.uuid().optional(),
}).refine((data) => Object.keys(data).length > 0, "Provide at least one field");

export const idParamSchema = z.object({ id: z.uuid() });

export const employerParamSchema = z.object({ employerId: z.uuid() });

//z.coerce converts an input value into the expected JavaScript type before validating it.
export const listQuerySchema = z.object({
    search: z.string().trim().min(1).max(100).optional(),
    role: z.enum(["employee", "hr_admin", "op_admin", "doctor"]).optional(),
    isActive: z.enum(["true", "false"]).transform((v) => v === "true").optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    page: z.coerce.number().int().min(1).default(1),
  });