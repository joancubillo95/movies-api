import { BaseRepository } from "../base.repository.js";

const LIST_USERS_QUERY = "SELECT id, username, role FROM USERS"
    + " ORDER BY UPPER(USERNAME) COLLATE \"C\", USERNAME COLLATE \"C\", ID"
    + " LIMIT $1 OFFSET $2"
const COUNT_USERS_QUERY = "SELECT COUNT(*) AS total FROM USERS"

export class UsersRepository extends BaseRepository {

    login = async ({ username }) => {
        try {
            const pool = await this.database.getPool()
            const [user] = (await pool.query("SELECT id, username, role, password_hash FROM USERS WHERE UPPER(USERNAME) = $1", [username.toUpperCase()])).rows
            return user
        } catch (error) {
            throw this.errorMapper.map(error)
        }
    }

    getByUsername = async ({ username }) => {
        try {
            const pool = await this.database.getPool()
            const [user] = (await pool.query("SELECT id, username, role FROM USERS WHERE UPPER(USERNAME) = $1", [username.toUpperCase()])).rows
            return user
        } catch (error) {
            throw this.errorMapper.map(error)
        }
    }

    getById = async ({ id }) => {
        try {
            const pool = await this.database.getPool()
            const response = await pool.query("SELECT id, username, role FROM USERS WHERE id = $1", [id])
            const [user] = response.rows
            return user
        } catch (error) {
            throw this.errorMapper.map(error)
        }
    }

    getAll = async ({ page, limit }) => {
        try {
            const pool = await this.database.getPool()
            const offset = (page - 1) * limit
            const [usersResult, countResult] = await Promise.all([
                pool.query(LIST_USERS_QUERY, [limit, offset]),
                pool.query(COUNT_USERS_QUERY)
            ])
            return { items: usersResult.rows, total: Number(countResult.rows[0].total) }
        } catch (error) {
            throw this.errorMapper.map(error)
        }
    }

}