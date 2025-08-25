import { z } from "zod";

export const eventSchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().min(10).max(2000).optional(),
  startDateTime: z.string().datetime(),
  endDateTime: z.string().datetime().optional(),
  location: z.string().min(3).max(200),
  capacity: z.number().positive().optional(),
  isPublic: z.boolean().default(true),
  customFields: z.record(z.any()).optional()
}).refine(
  (data) => !data.endDateTime || new Date(data.endDateTime) > new Date(data.startDateTime),
  { message: "End date must be after start date", path: ["endDateTime"] }
);

export const rsvpSchema = z.object({
  attendeeData: z.object({
    name: z.string().min(2).max(50),
    email: z.string().email(),
    phone: z.string().optional(),
    dietaryRestrictions: z.string().optional(),
    additionalInfo: z.record(z.any()).optional()
  }),
  notes: z.string().max(500).optional()
});
