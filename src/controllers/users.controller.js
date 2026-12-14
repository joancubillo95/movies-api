import { paginationErrorMessage, validatePagination } from "../schemas/pagination.schema.js"

export class UsersController {
    constructor({ usersRepository }) {
        this.usersRepository = usersRepository
    }

    getById = async (req, res) => {
        const { id } = req.params
        const user = await this.usersRepository.getById({ id })
        if (!user) {
            return res.status(404).json({ message: "User not found" })
        }
        res.json(user)
    }

    getByUsername = async (req, res) => {
        const { username } = req.params
        const user = await this.usersRepository.getByUsername({ username })
        if (!user) {
            return res.status(404).json({ message: "User not found" })
        }
        res.json(user)
    }

    getAll = async (req, res) => {
        const result = validatePagination(req.query)
        if (!result.success) {
            return res.status(400).json({ message: paginationErrorMessage(result.error) })
        }
        const { page, limit } = result.data
        const { items, total } = await this.usersRepository.getAll({ page, limit })
        res.json({
            data: items,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
        })
    }


}