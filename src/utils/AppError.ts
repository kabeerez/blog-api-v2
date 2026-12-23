class AppError extends Error {
    public readonly statusCode: number
    constructor( message = "Application error", statusCode = 400,) {
        super()
        this.message = message
        this.statusCode = statusCode
    }
}

export default AppError