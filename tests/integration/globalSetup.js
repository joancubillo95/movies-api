import { readFile, readdir } from "node:fs/promises"

import { TEST_DB } from "./testDb.js"
import path from "node:path"
import pg from "pg"

export default async function setup() {
    const client = new pg.Client({
        host: TEST_DB.PG_HOST,
        port: Number(TEST_DB.PG_PORT),
        user: TEST_DB.PG_USER,
        password: TEST_DB.PG_PASSWORD,
        database: TEST_DB.PG_DATABASE
    })
    await client.connect()

    try {
        const dir = path.resolve("db/postgres")
        const files = (await readdir(dir)).filter((file) => file.endsWith(".sql")).sort()
        for (const file of files) {
            await client.query(await readFile(path.join(dir, file), "utf8"))
        }
    } finally {
        await client.end()
    }
}