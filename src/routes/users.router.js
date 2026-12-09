import { Router } from "express"
import { UsersController } from "../controllers/users.controller.js"
import { authenticateJWT } from "../middlewares/auth.js"
import { requireRole } from "../middlewares/roleMiddleware.js"
import { validateIdParam } from "../middlewares/validateId.js"

export const createUsersRouter = ({ usersRepository }) => {
    const usersRouter = Router()

    const usersController = new UsersController({ usersRepository })

    usersRouter.param("id", validateIdParam)
    usersRouter.get("/", requireRole("admin"), usersController.getAll)
    usersRouter.get("/:id", usersController.getById)
    usersRouter.get("/username/:username", usersController.getByUsername)

    return usersRouter
}