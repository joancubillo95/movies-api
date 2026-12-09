import z, { date } from 'zod'

const movieSchema = z.object({
    title: z.string({
        invalid_type_error: 'Movie title must be a string',
        required_error: 'Movie title is required.'
    }).max(255),
    year: z.number().int().min(1900).max(new Date().getFullYear()),
    director: z.string().max(255),
    duration: z.number().int().positive(),
    rate: z.number().min(0).max(10),
    poster: z.url({
        protocol: /^https?$/,
        message: 'Poster must be a valid URL'
    }).max(255),
    genre: z.array(
        z.enum(['Action', 'Adventure', 'Crime', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Thriller', 'Sci-Fi', 'Romance']),
        {
            required_error: 'Movie genre is required.',
            invalid_type_error: 'Movie genre must be an array of enum Genre'
        }
    ).min(1, 'Movie must have at least one genre')
})

export const validateMovie = (movie) => {
    return movieSchema.safeParse(movie)
}

const partialMovieSchema = movieSchema.partial().refine(
    (movie) => Object.keys(movie).length > 0,
    { message: "At least one field is required" }
)

export const validatePartialMovie = (movie) => {
    return partialMovieSchema.safeParse(movie)
}