import { AppError } from "../utils/appError.js"
import cors from "cors"
import { env } from "../config/env.js"

const isSameOrigin = (origin, host) => {
    try {
        return new URL(origin).host === host
    } catch {
        return false
    }
}

export const corsMiddleware = cors((req, callback) => {
    const origin = req.headers.origin
    const allowed = !origin
        || isSameOrigin(origin, req.headers.host)
        || env.CORS_ORIGINS.includes(origin)

    if (!allowed) {
        return callback(new AppError("Origin not allowed", 403))
    }
    callback(null, { origin: allowed, credentials: true })
})