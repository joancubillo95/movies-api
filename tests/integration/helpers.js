import { CreateApp } from "../../src/app.js"
import { MoviesRepository } from "../../src/repositories/pg/movies.postgres.repository.js"
import { PgDatabase } from "../../src/config/postgresSqlConnection.js"
import { PostgresErrorMapper } from "../../src/utils/ErrorMappers/postgresErrorMapper.js"
import { UsersRepository } from "../../src/repositories/pg/users.repository.js"
import bcrypt from "bcrypt"
import request from "supertest"

export const API_KEY = "test-api-key"

export const database = new PgDatabase()
const errorMapper = new PostgresErrorMapper()

export const app = CreateApp({
    moviesRepository: new MoviesRepository(database, errorMapper),
    usersRepository: new UsersRepository(database, errorMapper)
})

export const resetDatabase = async () => {
    const pool = await database.getPool()
    await pool.query("TRUNCATE movie, users CASCADE")
}

export const createUser = async ({ username, password, role }) => {
    const pool = await database.getPool()
    const passwordHash = await bcrypt.hash(password, 4)
    await pool.query(
        "INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3)",
        [username, passwordHash, role]
    )
}

export const loginAs = async ({ username, password }) => {
    const response = await request(app)
        .post("/api/v1/auth/login")
        .set("api-key", API_KEY)
        .send({ username, password })
    return response.body.token
}