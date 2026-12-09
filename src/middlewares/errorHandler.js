import { AppError } from "../utils/appError.js"
import { ENV } from "../config/env.js"

const logError = (err, req) => {
  const status = err.statusCode ?? 500
  const summary = `${req.method} ${req.originalUrl} -> ${status}: ${err.message}`

  if (status >= 500) {
    console.error(summary)
    console.error(err.stack)
    if (err.originalError) {
      console.error("Original error:", err.originalError)
    }
  } else {
    console.warn(summary)
  }
}

export function errorHandler(err, req, res, next) {
  logError(err, req)

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON body" })
  }

  if (ENV === "development") {
    return res.status(err.statusCode ?? 500).json({
      message: err.message + ". Check logs for additional information.",
    })
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ message: err.message })
  }

  return res.status(500).json({ error: "Internal Server Error" })
}