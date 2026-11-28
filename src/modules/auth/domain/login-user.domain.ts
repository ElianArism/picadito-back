import z from "zod";

const LoginSchema = z.object({
  email: z.email(),
  password: z.string(),
});

export type LoginUser = z.infer<typeof LoginSchema>;
