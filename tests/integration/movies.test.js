import { API_KEY, app, createMovie, createUser, database, loginAs, resetDatabase } from "./helpers.js"
import { afterAll, beforeEach, describe, expect, it } from "vitest"

import request from "supertest"

const reader = { username: "reader", password: "Secret123!" }

// Expected order: UPPER(title) by code point, then title by code point, then id.
// "ALIEN" and "Alien" tie on UPPER(title) and are ordered by the second key.
const SORTED_TITLES = [
    "12 Angry Men",
    "2001: A Space Odyssey",
    "ALIEN",
    "Alien",
    "alien vs predator",
    "Amelie",
    "back to the future",
    "Blade Runner",
    "Casablanca",
    "chinatown",
    "Die Hard",
    "E.T.",
    "Fargo",
    "gladiator",
    "Heat",
    "inception",
    "Jaws",
    "Memento",
    "Psycho",
    "Se7en",
    "Sicario",
    "the Godfather",
    "The Matrix",
    "Up",
    "Zodiac"
]

// Insert in a scrambled but fixed order so the result cannot come from insertion order.
const INSERT_ORDER = SORTED_TITLES.map((_, index) => SORTED_TITLES[(index * 7) % SORTED_TITLES.length])

let token

const listMovies = (query = {}) => request(app)
    .get("/api/v1/movie")
    .query(query)
    .set("api-key", API_KEY)
    .set("Authorization", `Bearer ${token}`)

const titlesOf = (response) => response.body.data.map((movie) => movie.title)

beforeEach(async () => {
    await resetDatabase()
    await createUser({ ...reader, role: "user" })
    for (const title of INSERT_ORDER) {
        await createMovie({ title })
    }
    token = await loginAs(reader)
})

afterAll(async () => {
    await database.close()
})

describe("GET /api/v1/movie pagination", () => {
    it("returns the first 20 movies with the default page and limit", async () => {
        const response = await listMovies()

        expect(response.status).toBe(200)
        expect(response.body.pagination).toEqual({ page: 1, limit: 20, total: 25, totalPages: 2 })
        expect(titlesOf(response)).toEqual(SORTED_TITLES.slice(0, 20))
        expect(response.body.data[0]).toMatchObject({
            id: expect.any(String),
            title: "12 Angry Men",
            genre: ["Drama"]
        })
    })

    it("returns the requested page with a custom limit", async () => {
        const response = await listMovies({ page: 2, limit: 10 })

        expect(response.status).toBe(200)
        expect(response.body.pagination).toEqual({ page: 2, limit: 10, total: 25, totalPages: 3 })
        expect(titlesOf(response)).toEqual(SORTED_TITLES.slice(10, 20))
    })

    it("returns a partial last page", async () => {
        const response = await listMovies({ page: 3, limit: 10 })

        expect(response.status).toBe(200)
        expect(titlesOf(response)).toEqual(SORTED_TITLES.slice(20))
    })

    it("returns every movie with the maximum limit", async () => {
        const response = await listMovies({ limit: 100 })

        expect(response.status).toBe(200)
        expect(response.body.pagination).toEqual({ page: 1, limit: 100, total: 25, totalPages: 1 })
        expect(titlesOf(response)).toEqual(SORTED_TITLES)
    })

    it("returns an empty page with 200 when the page is beyond the last one", async () => {
        const response = await listMovies({ page: 99 })

        expect(response.status).toBe(200)
        expect(response.body).toEqual({
            data: [],
            pagination: { page: 99, limit: 20, total: 25, totalPages: 2 }
        })
    })

    it("returns an empty first page when there are no movies", async () => {
        const pool = await database.getPool()
        await pool.query("TRUNCATE movie CASCADE")

        const response = await listMovies()

        expect(response.status).toBe(200)
        expect(response.body).toEqual({
            data: [],
            pagination: { page: 1, limit: 20, total: 0, totalPages: 0 }
        })
    })

    it("returns 400 when limit is above 100", async () => {
        const response = await listMovies({ limit: 101 })

        expect(response.status).toBe(400)
        expect(response.body).toEqual({ message: "limit must be at most 100" })
    })

    it("returns 400 when page is 0", async () => {
        const response = await listMovies({ page: 0 })

        expect(response.status).toBe(400)
        expect(response.body).toEqual({ message: "page must be at least 1" })
    })

    it("returns 400 when limit is not a number", async () => {
        const response = await listMovies({ limit: "abc" })

        expect(response.status).toBe(400)
        expect(response.body).toEqual({ message: "limit must be an integer" })
    })

    it("orders deterministically: pages joined together give every movie once, in order", async () => {
        const titles = []
        for (let page = 1; page <= 4; page++) {
            const response = await listMovies({ page, limit: 7 })
            expect(response.status).toBe(200)
            titles.push(...titlesOf(response))
        }

        expect(titles).toEqual(SORTED_TITLES)
        expect(new Set(titles).size).toBe(SORTED_TITLES.length)
    })

    it("returns the same page on repeated requests", async () => {
        const first = await listMovies({ page: 2, limit: 5 })
        const second = await listMovies({ page: 2, limit: 5 })

        expect(second.body).toEqual(first.body)
    })
})
