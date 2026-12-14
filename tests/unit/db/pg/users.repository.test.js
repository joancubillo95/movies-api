import { describe, expect, it, vi } from "vitest"

import { UsersRepository } from "../../../../src/repositories/pg/users.repository.js"

const USER_ID = "550e8400-e29b-41d4-a716-446655440000"

const LIST_SQL = "SELECT id, username, role FROM USERS"
    + " ORDER BY UPPER(USERNAME) COLLATE \"C\", USERNAME COLLATE \"C\", ID"
    + " LIMIT $1 OFFSET $2"
const COUNT_SQL = "SELECT COUNT(*) AS total FROM USERS"

const createListQuery = ({ rows = [], total = "0" } = {}) => vi.fn(async (sql) => (
    sql === COUNT_SQL ? { rows: [{ total }] } : { rows }
))

const createRepository = (query) => {
    const database = {
        getPool: vi.fn().mockResolvedValue({ query }),
    }
    const errorMapper = {
        map: vi.fn((error) => error),
    }
    const repository = new UsersRepository(database, errorMapper)

    return { repository, database, errorMapper }
}

describe("UsersRepository.getAll", () => {
    it("returns one page of users and the total", async () => {
        const rows = [
            { id: USER_ID, username: "admin", role: "admin" },
            { id: "660e8400-e29b-41d4-a716-446655440000", username: "user", role: "user" },
        ]
        const query = createListQuery({ rows, total: "2" })
        const { repository } = createRepository(query)

        const result = await repository.getAll({ page: 1, limit: 20 })

        expect(query).toHaveBeenCalledWith(LIST_SQL, [20, 0])
        expect(query).toHaveBeenCalledWith(COUNT_SQL)
        expect(result).toEqual({ items: rows, total: 2 })
    })

    it("computes the offset from page and limit", async () => {
        const query = createListQuery()
        const { repository } = createRepository(query)

        await repository.getAll({ page: 3, limit: 10 })

        expect(query).toHaveBeenCalledWith(LIST_SQL, [10, 20])
    })

    it("returns an empty page with the total when the page is out of range", async () => {
        const query = createListQuery({ total: "137" })
        const { repository } = createRepository(query)

        const result = await repository.getAll({ page: 99, limit: 20 })

        expect(result).toEqual({ items: [], total: 137 })
    })

    it("throws the mapped error when the query fails", async () => {
        const error = new Error("query failed")
        const query = vi.fn().mockRejectedValue(error)
        const { repository, errorMapper } = createRepository(query)

        await expect(repository.getAll({ page: 1, limit: 20 })).rejects.toBe(error)
        expect(errorMapper.map).toHaveBeenCalledWith(error)
    })
})
