import { configDefaults, defineConfig } from "vitest/config"

export default defineConfig({
    test: {
        exclude: [...configDefaults.exclude, "tests/integration/**"],
        env: {
            NODE_ENV: "production",
            PORT: "3000",
            API_KEY: "test-api-key",
            DB_DRIVER: "postgres",
            JWT_SECRET: "a".repeat(32),
            JWT_REFRESH: "b".repeat(32),
            PG_HOST: "localhost",
            PG_PORT: "5432",
            PG_USER: "test",
            PG_PASSWORD: "test",
            PG_DATABASE: "movies_test",
        },
    },
})