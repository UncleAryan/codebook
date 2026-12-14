export const DEV_SERVER_URL = 'http://localhost:5555'; 

export function isDev(): boolean {
    return process.env.NODE_ENV === 'development';
}