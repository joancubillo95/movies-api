import { defineConfig } from "vitest/config"

export default defineConfig({
    test: {
        env: {
            NODE_ENV: "production",
            PORT: "3000",
            API_KEY: "test-api-key",
            DB_DRIVER: "postgres",
            JWT_SECRET: "a".repeat(32),
            JWT_REFRESH: "b".repeat(32),
        },
    },
})