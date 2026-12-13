import { env } from "./env.js";
import sql from "mssql"

const config = {
    user: env.MSSQL_USER,
    password: env.MSSQL_PASSWORD,
    server: env.MSSQL_SERVER,
    database: env.MSSQL_DATABASE,
    options: {
        encrypt: true,
        trustServerCertificate: true
    },
    pool: {
        max: 2,
        min: 0,
        idleTimeoutMillis: 20000
    }
};

export class MssqlDatabase {
    constructor() {
        this.pool = null
        this.poolPromise = null
    }

    getPool = async () => {
        if (this.pool) {
            return this.pool
        }

        if (!this.poolPromise) {
            this.poolPromise = new sql.ConnectionPool(config)
                .connect()
                .then(pool => {
                    this.pool = pool
                    return pool
                })
                .catch(error => {
                    this.poolPromise = null
                    throw error
                })
        }

        return this.poolPromise
    }

    createTransaction = async () => {
        const pool = this.pool ?? await this.getPool()
        return new sql.Transaction(pool)
    }

    close = async () => {
        if (this.pool) {
            await this.pool.close()
            this.pool = null
        }

    }
}
