import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken'
import { randomBytes, createHash } from 'node:crypto';

export const signJwt = (payload: object, key: string) => {
    const options: SignOptions = { expiresIn: "15m" };

    return jwt.sign(payload, key, options)
}

export const verifyToken = (token: string, key: string) => {
    try {
        return jwt.verify(token, key) as JwtPayload
    } catch (error) {
        return false;
    }
}

export const generateRefreshToken = ()=> randomBytes(32).toString('base64url')

export const hashRefreshToken = (token: string)=>  createHash("sha256").update(token).digest("hex")