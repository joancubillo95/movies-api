import { API_KEY, app, createUser, database, resetDatabase } from "./helpers.js"
import { afterAll, beforeEach, describe, expect, it } from "vitest"

import request from "supertest"

const credentials = { username: "admin", password: "Secret123!" }

beforeEach(async () => {
    await resetDatabase()
    await createUser({ ...credentials, role: "admin" })
})

afterAll(async () => {
    await database.close()
})

describe("POST /api/v1/auth/login", () => {
    const login = (body) => request(app).post("/api/v1/auth/login").set("api-key", API_KEY).send(body)

    it("returns a token and the user for valid credentials", async () => {
        const response = await login(credentials)

        expect(response.status).toBe(200)
        expect(response.body.token).toEqual(expect.any(String))
        expect(response.body.user).toMatchObject({ username: "admin", role: "admin" })
        expect(response.body.user.password_hash).toBeUndefined()
    })

    it("ignores username casing", async () => {
        const response = await login({ ...credentials, username: "ADMIN" })

        expect(response.status).toBe(200)
    })

    it("returns 401 for a wrong password", async () => {
        const response = await login({ ...credentials, password: "wrong" })

        expect(response.status).toBe(401)
    })

    it("returns 401 for an unknown user", async () => {
        const response = await login({ username: "ghost", password: "whatever" })

        expect(response.status).toBe(401)
    })

    it("returns 400 when the body is incomplete", async () => {
        const response = await login({ username: "admin" })

        expect(response.status).toBe(400)
    })
})

describe("protected routes", () => {
    it("returns 401 without api key", async () => {
        const response = await request(app).get("/api/v1/movie")

        expect(response.status).toBe(401)
    })

    it("returns 401 with api key but no token", async () => {
        const response = await request(app).get("/api/v1/movie").set("api-key", API_KEY)

        expect(response.status).toBe(401)
    })
})