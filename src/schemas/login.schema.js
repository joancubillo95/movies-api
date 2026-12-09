import z from "zod"

const loginSchema = z.object({
    username: z.string().min(1).max(100),
    password: z.string().min(1).max(128),
})

export const validateLoginInput = (input) => loginSchema.safeParse(input)