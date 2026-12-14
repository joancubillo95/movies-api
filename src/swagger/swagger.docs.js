import { authSwagger, healthSwagger, moviesSwagger, userSwagger } from "../utils/yamlParser.js"

import pkg from "../../package.json" with { type: "json" }

export const createSwaggerDocs = () => ({
    openapi: "3.0.0",
    info: {
        title: "Movies API",
        version: pkg.version,
        description: "API documentation"
    },
    servers: [{ url: "/" }],
    components: {
        securitySchemes: {
            ApiKeyAuth: {
                type: "apiKey",
                in: "header",
                name: "api-key"
            },
            bearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT"
            }
        },
        schemas: {
            ...moviesSwagger.components.schemas,
            ...userSwagger.components.schemas
        }
    },
    paths: {
        ...healthSwagger.paths,
        ...moviesSwagger.paths,
        ...authSwagger.paths,
        ...userSwagger.paths
    },
    security: [{ ApiKeyAuth: [] }]
})