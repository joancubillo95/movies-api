export const TEST_DB = {
    PG_HOST: process.env.TEST_DB_HOST ?? "localhost",
    PG_PORT: process.env.TEST_DB_PORT ?? "5433",
    PG_USER: "test",
    PG_PASSWORD: "test",
    PG_DATABASE: "movies_test"
}