import "dotenv/config"

import express, { json } from "express"

import { PORT } from "./config/env.js"
import { authenticateJWT } from "./middlewares/auth.js"
import cookieParser from "cookie-parser";
import { corsMiddleware } from "./middlewares/cors.js"
import { createHealthRouter } from "./routes/health.router.js"
import { createLoginRouter } from "./routes/login.router.js"
import { createMovieRouter } from "./routes/movies.router.js"
import { createSwaggerDocs } from "./swagger/swagger.docs.js"
import { createUsersRouter } from "./routes/users.router.js"
import { errorHandler } from "./middlewares/errorHandler.js"
import helmet from "helmet";
import { limiter } from "./middlewares/trafficLimiter.js"
import swaggerUi from "swagger-ui-express"
import { validateApiKey } from "./middlewares/validateApiKey.js"

export const CreateApp = ({ moviesRepository, usersRepository }) => {
    const apiVers = "/api/v1"
    const app = express()
    const url = `http://localhost:${PORT}`
    app.disable("x-powered-by")
        .use(helmet())
        .use(corsMiddleware)
        .use(json())
        .use(apiVers + "/", createHealthRouter())
        .use(limiter)
        .use(cookieParser())
        .use(validateApiKey)
        .use(apiVers + "/api-docs", swaggerUi.serve, swaggerUi.setup(createSwaggerDocs(url)))
        .use(apiVers + "/auth", createLoginRouter({ usersRepository }))
        .use(apiVers + "/user", authenticateJWT, createUsersRouter({ usersRepository }))
        .use(apiVers + "/movie", authenticateJWT, createMovieRouter({ moviesRepository }))
        .use(errorHandler)
    return app
}