import { vi } from "vitest"

vi.mock("../../src/middlewares/trafficLimiter.js", () => ({
    limiter: (req, res, next) => next(),
    loginLimiter: (req, res, next) => next()
}));