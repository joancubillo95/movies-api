import { BaseRepository } from "../base.repository.js"

const LIST_MOVIES_QUERY = "SELECT * FROM VW_MOVIES_WITH_GENRES"
    + " ORDER BY UPPER(TITLE) COLLATE \"C\", TITLE COLLATE \"C\", ID"
    + " LIMIT $1 OFFSET $2"
const COUNT_MOVIES_QUERY = "SELECT COUNT(*) AS total FROM VW_MOVIES_WITH_GENRES"

export class MoviesRepository extends BaseRepository {
    getAll = async ({ page, limit }) => {
        try {
            const pool = await this.database.getPool()
            const offset = (page - 1) * limit
            const [moviesResult, countResult] = await Promise.all([
                pool.query(LIST_MOVIES_QUERY, [limit, offset]),
                pool.query(COUNT_MOVIES_QUERY)
            ])
            const items = moviesResult.rows.map(movie => ({
                ...movie,
                genre: movie.genre.split(",")
            }))
            return { items, total: Number(countResult.rows[0].total) }
        } catch (error) {
            throw this.errorMapper.map(error)
        }
    }
    getById = async (id) => {
        try {
            const pool = await this.database.getPool()
            const query = "SELECT * FROM VW_MOVIES_WITH_GENRES WHERE ID = $1"
            const values = [id]
            let movie = (await pool.query(query, values)).rows[0]
            if (!movie) {
                return null
            }
            movie = {
                ...movie,
                genre: movie.genre.split(",")
            }
            return movie
        } catch (error) {
            throw this.errorMapper.map(error)
        }

    }

    create = async ({ input }) => {
        const {
            title,
            year,
            director,
            duration,
            rate,
            poster,
            genre: genreInput
        } = input

        let query
        let values
        const pool = await this.database.getPool()
        const client = await pool.connect()

        try {
            await client.query("BEGIN")
            const [{ id: newId }] = (await client.query("SELECT GEN_RANDOM_UUID() ID")).rows

            query = "INSERT INTO MOVIE (ID, TITLE, YEAR, DIRECTOR, DURATION, RATE, POSTER)"
                + " VALUES($1, $2, $3, $4, $5, $6, $7) RETURNING *"
            values = [newId, title, year, director, duration, rate, poster]

            const res = await client.query(query, values)

            for (const genre of genreInput) {
                const lowerGenre = genre.toLowerCase()
                query = "INSERT INTO MOVIE_GENRES (MOVIE_ID, GENRE_ID) VALUES ($1, (SELECT ID FROM GENRE WHERE LOWER(NAME) = $2))"
                values = [newId, lowerGenre]
                await client.query(query, values)
            }

            await client.query("COMMIT")

            let [newMovie] = res.rows
            newMovie = { ...newMovie, genre: genreInput }

            return newMovie
        } catch (error) {
            await client.query("ROLLBACK")
            throw this.errorMapper.map(error)

        } finally {
            await client.release()
        }
    }

    update = async ({ id, input }) => {
        const {
            title,
            year,
            director,
            duration,
            rate,
            poster,
            genre: genreInput
        } = input
        let rowsAffected = 0;
        const pool = await this.database.getPool()
        const transaction = await pool.connect()

        try {
            await transaction.query("BEGIN")
            const values = [id]
            const updateColumns = []
            if (title !== undefined) {
                values.push(title)
                updateColumns.push(`TITLE = $${values.length}`)
            }
            if (year !== undefined) {
                values.push(year)
                updateColumns.push(`YEAR = $${values.length}`)
            }
            if (director !== undefined) {
                values.push(director)
                updateColumns.push(`DIRECTOR = $${values.length}`)
            }
            if (duration !== undefined) {
                values.push(duration)
                updateColumns.push(`DURATION = $${values.length}`)
            }
            if (rate !== undefined) {
                values.push(rate)
                updateColumns.push(`RATE = $${values.length}`)
            }
            if (poster !== undefined) {
                values.push(poster)
                updateColumns.push(`POSTER = $${values.length}`)
            }

            if (values.length === 1 && (!genreInput || genreInput.length === 0)) {
                throw new Error("Nothing to update")
            } else if (values.length > 1) {

                const result = await transaction.query("UPDATE MOVIE SET " + updateColumns.join(",") + " WHERE ID = $1", values)
                rowsAffected += result.rowCount
            }

            if (genreInput && genreInput.length > 0) {
                const result = await transaction.query("CALL SP_UPDATE_MOVIE_GENRES($1, $2)", [id, genreInput.join(",")])
                rowsAffected += result.rowCount
            }
            await transaction.query("COMMIT")
            return rowsAffected
        } catch (error) {
            await transaction.query("ROLLBACK")
            throw this.errorMapper.map(error)
        } finally {
            await transaction.release()
        }
    }

    delete = async ({ id }) => {
        try {
            const query = "DELETE FROM MOVIE WHERE ID = $1"
            const values = [id]
            const result = await (await this.database.getPool()).query(query, values)
            return result.rowCount > 0
        } catch (error) {
            throw this.errorMapper.map(error)
        }
    }
}