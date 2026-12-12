export const TEST_DB = {
    DB_HOST: process.env.TEST_DB_HOST ?? "localhost",
    DB_PORT: process.env.TEST_DB_PORT ?? "5433",
    DB_USER: "test",
    DB_PASSWORD: "test",
    DB_DATABASE: "movies_test"
}