import { z } from "zod";

export const RegisterSchema = z.object({
  email: z.email("Email tidak valid."),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter.")
    .max(100, "Password terlalu panjang."),
  deviceId: z.string().max(200).optional().default(""),
});

export const LoginSchema = z.object({
  email: z.email("Email tidak valid."),
  password: z.string().min(1, "Password wajib diisi."),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
