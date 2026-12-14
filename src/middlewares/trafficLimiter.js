import { rateLimit } from "express-rate-limit"

export const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 80,
    skip: (req) => req.path.startsWith("/api/v1/api-docs"),
    message: "Too many requests, please try again later.",
    legacyHeaders: false,
})

export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many login attempts, please try again later." }
})