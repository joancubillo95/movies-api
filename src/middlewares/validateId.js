import z from "zod"

const idSchema = z.guid()

export const validateIdParam = (req, res, next, id) => {
    if (!idSchema.safeParse(id).success) {
        return res.status(400).json({ message: "Invalid id: must be a UUID" })
    }
    next()
}