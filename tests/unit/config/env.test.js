import { afterEach, describe, expect, it, vi } from "vitest"

const loadEnv = () => import("../../../src/config/env.js")

describe("env validation", () => {
    afterEach(() => {
        vi.unstubAllEnvs()
        vi.resetModules()
    })

    it("rejects identical JWT secrets", async () => {
        vi.stubEnv("JWT_SECRET", "x".repeat(32))
        vi.stubEnv("JWT_REFRESH", "x".repeat(32))

        await expect(loadEnv()).rejects.toThrow("must be different values")
    })

    it("accepts different JWT secrets", async () => {
        await expect(loadEnv()).resolves.toBeDefined()
    })
})