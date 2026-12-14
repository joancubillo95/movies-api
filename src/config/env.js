import dotenv from "dotenv"
import { z } from "zod"

dotenv.config()

const commonSchema = z.object({
    NODE_ENV: z.enum(["development", "production"]).default("development"),
    PORT: z.coerce.number().int().positive(),
    API_KEY: z.string().min(1),
    JWT_SECRET: z.string().min(32),
    JWT_REFRESH: z.string().min(32),
    CORS_ORIGINS: z.string().default("http://localhost:5173")
        .transform((value) => value.split(",").map((origin) => origin.trim()).filter(Boolean))
})

const postgresSchema = commonSchema.extend({
    DB_DRIVER: z.literal("postgres"),
    PG_HOST: z.string().min(1),
    PG_PORT: z.coerce.number().int().positive(),
    PG_USER: z.string().min(1),
    PG_PASSWORD: z.string().min(1),
    PG_DATABASE: z.string().min(1)
})

const mssqlSchema = commonSchema.extend({
    DB_DRIVER: z.literal("mssql"),
    MSSQL_SERVER: z.string().min(1),
    MSSQL_USER: z.string().min(1),
    MSSQL_PASSWORD: z.string().min(1),
    MSSQL_DATABASE: z.string().min(1)
})

const envSchema = z.discriminatedUnion("DB_DRIVER", [postgresSchema, mssqlSchema]).refine(
    (values) => values.JWT_SECRET !== values.JWT_REFRESH,
    {
        message: "JWT_SECRET and JWT_REFRESH must be different values",
        path: ["JWT_REFRESH"]
    }
)

const result = envSchema.safeParse(process.env)

if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`)
}

export const env = result.data

export const ENV = env.NODE_ENV
export const PORT = env.PORT
export const API_KEY = env.API_KEY
export const DB_DRIVER = env.DB_DRIVER
export const JWT_SECRET = env.JWT_SECRET
export const JWT_REFRESH = env.JWT_REFRESH
