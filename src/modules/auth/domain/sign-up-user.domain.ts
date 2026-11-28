import z from "zod";

const SignUpUserSchema = z.object({
  email: z.email(),
  name: z.string(),
  lastName: z.string(),
  userName: z.string(),
  password: z.string(),
  birthDate: z.date(),
  phoneNumber: z.number().optional(),
  description: z.string().optional(),
  photoURL: z.string().optional(),
  score: z.number().optional(),
});

const UserSchema = z.object({
  ...SignUpUserSchema.shape,
  id: z.number(), // autoincremental id, we'll perform lookups by email
});

export type User = z.infer<typeof UserSchema>;
export type SignUpUser = z.infer<typeof SignUpUserSchema>;
