import { describe, expect, it } from "vitest"
import { paginationErrorMessage, validatePagination } from "../../../src/schemas/pagination.schema.js"

const errorFor = (query) => {
    const result = validatePagination(query)
    expect(result.success).toBe(false)
    return paginationErrorMessage(result.error)
}

describe("validatePagination", () => {
    it("applies the defaults when no params are given", () => {
        expect(validatePagination({}).data).toEqual({ page: 1, limit: 20 })
        expect(validatePagination(undefined).data).toEqual({ page: 1, limit: 20 })
    })

    it("coerces query string values to integers", () => {
        expect(validatePagination({ page: "2", limit: "10" }).data).toEqual({ page: 2, limit: 10 })
    })

    it("accepts the limit boundaries", () => {
        expect(validatePagination({ limit: "1" }).data.limit).toBe(1)
        expect(validatePagination({ limit: "100" }).data.limit).toBe(100)
    })

    it("ignores unknown params", () => {
        expect(validatePagination({ page: "1", sort: "title" }).data).toEqual({ page: 1, limit: 20 })
    })

    it("rejects page below 1", () => {
        expect(errorFor({ page: "0" })).toBe("page must be at least 1")
    })

    it("rejects limit below 1 or above 100", () => {
        expect(errorFor({ limit: "0" })).toBe("limit must be at least 1")
        expect(errorFor({ limit: "101" })).toBe("limit must be at most 100")
    })

    it("rejects non-integer and non-numeric values", () => {
        expect(errorFor({ page: "1.5" })).toBe("page must be an integer")
        expect(errorFor({ limit: "abc" })).toBe("limit must be an integer")
    })

    it("joins every issue into one message", () => {
        expect(errorFor({ page: "0", limit: "101" }))
            .toBe("page must be at least 1; limit must be at most 100")
    })
})
