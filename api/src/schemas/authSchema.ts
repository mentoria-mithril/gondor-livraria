import { z } from 'zod';

export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email('Email inválido.'),
    senha: z.string().min(1, 'Informe a senha.').max(72, 'A senha deve ter no máximo 72 caracteres.'),
});

export type LoginInput = z.infer<typeof loginSchema>;
