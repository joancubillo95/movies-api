import { describe, expect, it } from "vitest";

import { CreateApp } from "../../src/app";
import request from "supertest"

const app = CreateApp({ moviesRepository: {}, usersRepository: {} })

describe("GET /api/v1/", () => {
    it("responds 200 with a valid API key", async () => {
        const res = await request(app).get("/api/v1/").set("api-key", "test-api-key")

        expect(res.status).toBe(200)
        expect(res.body.status).toBe("ok")
    })

    it("responds 401 without an API key", async () => {
        const res = await request(app).get("/api/v1")
        expect(res.status).toBe(401)
    })
})