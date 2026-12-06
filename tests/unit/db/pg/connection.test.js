import { describe, expect, it, vi } from "vitest";

import { PgDatabase } from "../../../../src/config/postgresSqlConnection";

describe("PgDatabase.getPool", () => {
    it("logs idle client errors instead of crashing", async () => {
        const log = vi.spyOn(console, "error").mockImplementation(() => { })
        const database = new PgDatabase()
        const pool = await database.getPool()

        expect(() => pool.emit("error", new Error("Connection terminated"))).not.toThrow()
        expect(log).toHaveBeenCalled()

        log.mockRestore()
        await database.close()
    })
})