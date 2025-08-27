import { DataSource } from "typeorm";
import * as dotenv from "dotenv";
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import * as fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: '.env' });

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5432", 10),
    username: process.env.DB_USER || "postgres",
    password: process.env.DB_PASS || "password",
    database: process.env.DB_NAME || "repair_system",
    // ssl: process.env.NODE_ENV === 'production' ? {
    //     rejectUnauthorized: false
    // } : false,
    ssl: {
        rejectUnauthorized: true,
        ca: fs.readFileSync(process.env.DB_CA_CERT_PATH || "certs/ca.pem").toString(),
    },
    // 🔧 Fixed glob patterns
    entities: [
        join(__dirname, "database/models/*.model.{ts,js}"),
        join(__dirname, "database/models/**/*.model.{ts,js}") // Include subdirectories
    ],
    migrations: [join(__dirname, "database/*.{ts,js}")],

    synchronize: false,
    logging: process.env.NODE_ENV === "development",
});