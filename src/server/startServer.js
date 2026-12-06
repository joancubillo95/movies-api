import { PORT } from "../config/env.js"

export const startServer = ({ app, database }) => {
    const server = app.listen(PORT, () => {
        console.log(`server listening on port http://localhost:${PORT}`)
    })

    const shutdown = () => {
        console.log("Shutting down...")

        server.close(async () => {
            console.log("Closing database...")
            await database.close()
            process.exit(0)
        })
    }

    process.on("SIGINT", shutdown)
    process.on("SIGTERM", shutdown)
}