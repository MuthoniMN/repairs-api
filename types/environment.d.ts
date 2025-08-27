declare namespace NodeJS {
    interface ProcessEnv {
        PORT: string,
        NODE_ENV: string,
        DB_HOST: string,
        DB_PORT: string,
        DB_USER: string,
        DB_PASS: string,
        DB_NAME: string,
        JWT_SECRET_KEY: string,
        JWT_REFRESH_KEY: string,
        FRONTEND_URL: string,
        CLOUDINARY_CLOUD_NAME: string,
        CLOUDINARY_API_KEY: string,
        CLOUDINARY_API_SECRET: string,
        SMTP_HOST: string,
        SMTP_PORT: string,
        SMTP_FROM: string,
        SMTP_USER: string,
        SMTP_PASS: string
    }
}