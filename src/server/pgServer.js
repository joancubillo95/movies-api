import { CreateApp } from "../app.js"
import { MoviesRepository } from "../repositories/pg/movies.postgres.repository.js"
import { PgDatabase } from "../config/postgresSqlConnection.js"
import { PostgresErrorMapper } from "../utils/ErrorMappers/postgresErrorMapper.js"
import { UsersRepository } from "../repositories/pg/users.repository.js"
import { startServer } from "./startServer.js"

const database = new PgDatabase()
const errorMapper = new PostgresErrorMapper()
const moviesRepository = new MoviesRepository(database, errorMapper)
const usersRepository = new UsersRepository(database, errorMapper)


const app = CreateApp({ moviesRepository: moviesRepository, usersRepository: usersRepository })
startServer({ app, database })