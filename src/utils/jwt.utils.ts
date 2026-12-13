import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken'

export const signJwt = (payload: object, key: string) => {
    const options: SignOptions = { expiresIn: "1h" };

    return jwt.sign(payload, key, options)
}

export const verifyToken = (token: string, key: string) => {
    try {
        return jwt.verify(token, key) as JwtPayload
    } catch (error) {
        return false;
    }
}