import { env } from "./env.js";
import pg from "pg"

const config = {
    user: env.PG_USER,
    password: env.PG_PASSWORD,
    host: env.PG_HOST,
    port: env.PG_PORT,
    database: env.PG_DATABASE,
}

export class PgDatabase {
    constructor() {
        this.pool = null
    }

    getPool = async () => {
        if (!this.pool) {
            this.pool = new pg.Pool(config)
            this.pool.on("error", (error) => {
                console.error("Idle PostgreSQL client error:", error.message)
            })
        }
        return this.pool
    }

    close = async () => {
        if (this.pool) {
            this.pool.end()
            this.pool = null
        }
    }
}
