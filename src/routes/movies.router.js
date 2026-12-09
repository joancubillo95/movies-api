import { MoviesController } from "../controllers/movies.controller.js"
import { Router } from "express"
import { authenticateJWT } from "../middlewares/auth.js"
import { requireRole } from "../middlewares/roleMiddleware.js"
import { validateIdParam } from "../middlewares/validateId.js"

export const createMovieRouter = ({ moviesRepository }) => {
    const moviesRouter = Router()

    const movieController = new MoviesController({ moviesRepository })

    moviesRouter.param("id", validateIdParam)
    moviesRouter.get("/", movieController.getAll)
    moviesRouter.get("/:id", movieController.getById)
    moviesRouter.post("/", requireRole("admin"), movieController.create)
    moviesRouter.delete("/:id", requireRole("admin"), movieController.delete)
    moviesRouter.patch("/:id", requireRole("admin"), movieController.patch)
    moviesRouter.put("/:id", requireRole("admin"), movieController.put)

    return moviesRouter
}
