import { paginationErrorMessage, validatePagination } from "../schemas/pagination.schema.js"
import { validateMovie, validatePartialMovie } from "../schemas/movies.schema.js"

export class MoviesController {
    constructor({ moviesRepository }) {
        this.moviesRepository = moviesRepository
    }

    getAll = async (req, res) => {
        const result = validatePagination(req.query)
        if (!result.success) {
            return res.status(400).json({ message: paginationErrorMessage(result.error) })
        }
        const { page, limit } = result.data
        const { items, total } = await this.moviesRepository.getAll({ page, limit })
        res.json({
            data: items,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
        })
    }

    getById = async (req, res) => {
        const { id } = req.params
        const movie = await this.moviesRepository.getById(id)
        if (!movie) {
            return res.status(404).json({ message: "Movie not found" })
        }
        res.json(movie)
    }

    create = async (req, res) => {
        const result = validateMovie(req.body)

        if (!result.success) {
            return res.status(400).json({ error: JSON.parse(result.error.message) })
        }

        const newMovie = await this.moviesRepository.create({ input: result.data })

        return res.status(201).json(newMovie)
    }

    patch = async (req, res) => {
        const { id } = req.params
        const result = validatePartialMovie(req.body)

        if (!result.success) {
            return res.status(400).json({ error: JSON.parse(result.error.message) })
        }

        const movie = await this.moviesRepository.getById(id)
        if (!movie) {
            return res.status(404).json({ message: "Movie not found" })
        }

        await this.moviesRepository.update({ id, input: result.data })

        return res.json({ message: "Movie updated" })
    }

    put = async (req, res) => {
        const { id } = req.params
        const result = validateMovie(req.body)

        if (!result.success) {
            return res.status(400).json({ error: JSON.parse(result.error.message) })
        }

        const movie = await this.moviesRepository.getById(id)
        if (!movie) {
            return res.status(404).json({ message: "Movie not found" })
        }
        await this.moviesRepository.update({ id, input: result.data })

        return res.json({ message: "Movie updated" })
    }

    delete = async (req, res) => {
        const { id } = req.params
        const deleted = await this.moviesRepository.delete({ id })
        if (!deleted) {
            return res.status(404).json({ message: 'Movie not found' })
        }
        return res.status(204).end()
    }
}