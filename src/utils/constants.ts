export const SEVEN_DAYS = 1000 * 60 * 60 * 24 * 7 // milliseconds

export interface ApiResponse<T> {
    success: true;
    message: string;
    data: T;
}