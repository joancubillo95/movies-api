import { TEST_DB } from "./tests/integration/testDb.js"
import { defineConfig } from "vitest/config"

export default defineConfig({
    test: {
        include: ["tests/integration/**/*.test.js"],
        globalSetup: ["tests/integration/globalSetup.js"],
        setupFiles: ["tests/integration/setup.js"],
        fileParallelism: false,
        env: {
            NODE_ENV: "production",
            PORT: "3000",
            API_KEY: "test-api-key",
            DB_DRIVER: "postgres",
            JWT_SECRET: "a".repeat(32),
            JWT_REFRESH: "b".repeat(32),
            ...TEST_DB
        }
    }
})