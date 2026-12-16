import { API_KEY, app, createUser, database, loginAs, resetDatabase } from "./helpers.js"
import { afterAll, beforeEach, describe, expect, it } from "vitest"

import request from "supertest"

const PASSWORD = "Secret123!"
const admin = { username: "admin", password: PASSWORD }
const regularUser = { username: "mallory", password: PASSWORD }

// Expected order: UPPER(username) by code point, then username, then id.
const SORTED_USERNAMES = [
    "admin",
    "alice",
    "Bob",
    "Carlos",
    "dave",
    "Eve",
    "mallory",
    "reader",
    "Trent",
    "zoe"
]

const INSERT_ORDER = SORTED_USERNAMES.map((_, index) => SORTED_USERNAMES[(index * 3) % SORTED_USERNAMES.length])

const listUsers = (token, query = {}) => request(app)
    .get("/api/v1/user")
    .query(query)
    .set("api-key", API_KEY)
    .set("Authorization", `Bearer ${token}`)

const usernamesOf = (response) => response.body.data.map((user) => user.username)

let adminToken

beforeEach(async () => {
    await resetDatabase()
    for (const username of INSERT_ORDER) {
        await createUser({ username, password: PASSWORD, role: username === "admin" ? "admin" : "user" })
    }
    adminToken = await loginAs(admin)
})

afterAll(async () => {
    await database.close()
})

describe("GET /api/v1/user pagination", () => {
    it("returns every user with the default page and limit, without password hashes", async () => {
        const response = await listUsers(adminToken)

        expect(response.status).toBe(200)
        expect(response.body.pagination).toEqual({ page: 1, limit: 20, total: 10, totalPages: 1 })
        expect(usernamesOf(response)).toEqual(SORTED_USERNAMES)
        for (const user of response.body.data) {
            expect(Object.keys(user).sort()).toEqual(["id", "role", "username"])
        }
    })

    it("returns the requested page with a custom limit", async () => {
        const response = await listUsers(adminToken, { page: 2, limit: 3 })

        expect(response.status).toBe(200)
        expect(response.body.pagination).toEqual({ page: 2, limit: 3, total: 10, totalPages: 4 })
        expect(usernamesOf(response)).toEqual(SORTED_USERNAMES.slice(3, 6))
    })

    it("returns an empty page with 200 when the page is beyond the last one", async () => {
        const response = await listUsers(adminToken, { page: 5, limit: 3 })

        expect(response.status).toBe(200)
        expect(response.body).toEqual({
            data: [],
            pagination: { page: 5, limit: 3, total: 10, totalPages: 4 }
        })
    })

    it("returns 400 when limit is above 100", async () => {
        const response = await listUsers(adminToken, { limit: 101 })

        expect(response.status).toBe(400)
        expect(response.body).toEqual({ message: "limit must be at most 100" })
    })

    it("returns 400 when page is 0", async () => {
        const response = await listUsers(adminToken, { page: 0 })

        expect(response.status).toBe(400)
        expect(response.body).toEqual({ message: "page must be at least 1" })
    })

    it("orders deterministically: pages joined together give every user once, in order", async () => {
        const usernames = []
        for (let page = 1; page <= 4; page++) {
            const response = await listUsers(adminToken, { page, limit: 3 })
            expect(response.status).toBe(200)
            usernames.push(...usernamesOf(response))
        }

        expect(usernames).toEqual(SORTED_USERNAMES)
        expect(new Set(usernames).size).toBe(SORTED_USERNAMES.length)
    })

    it("returns 403 for a non-admin user", async () => {
        const token = await loginAs(regularUser)

        const response = await listUsers(token, { page: 1, limit: 10 })

        expect(response.status).toBe(403)
    })

    it("returns 403 for a non-admin user even with invalid pagination params", async () => {
        const token = await loginAs(regularUser)

        const response = await listUsers(token, { page: 0 })

        expect(response.status).toBe(403)
    })
})
