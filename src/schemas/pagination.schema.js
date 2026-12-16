import z from "zod"

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20
const MAX_LIMIT = 100

const paginationSchema = z.object({
    page: z.coerce.number({ error: "page must be an integer" })
        .int({ error: "page must be an integer" })
        .min(1, { error: "page must be at least 1" })
        .default(DEFAULT_PAGE),
    limit: z.coerce.number({ error: "limit must be an integer" })
        .int({ error: "limit must be an integer" })
        .min(1, { error: "limit must be at least 1" })
        .max(MAX_LIMIT, { error: `limit must be at most ${MAX_LIMIT}` })
        .default(DEFAULT_LIMIT)
})

export const validatePagination = (query) => paginationSchema.safeParse(query ?? {})

export const paginationErrorMessage = (error) => error.issues.map((issue) => issue.message).join("; ")
