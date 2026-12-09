import { AppError } from "../utils/appError.js"
import { validateLoginInput } from "../schemas/login.schema.js"

export class LoginController {
    constructor({ loginService }) {
        this.loginService = loginService
    }

    login = async (req, res) => {
        const result = validateLoginInput(req.body)
        if (!result.success) {
            return res.status(400).json({ message: "username and password are required" })
        }
        const { username, password } = result.data
        const { token, refreshToken, user } = await this.loginService.validateLogin(username, password)
        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            maxAge: 24 * 60 * 60 * 1000,
            path: "/api/v1/auth"
        })
        res.json({ token, user })
    }

    refreshLogin = async (req, res) => {
        const { refreshToken } = req.cookies
        if (!refreshToken) {
            throw new AppError("Refresh token required", 401)
        }
        const { token, user } = await this.loginService.refreshLogin(refreshToken)
        res.json({ token, user })
    }
}