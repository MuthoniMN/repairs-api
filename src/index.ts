import "reflect-metadata"
import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import dotenv from "dotenv"
import router from "./routers/index.js";
import specs from "./config/swagger.js";
import { AppDataSource } from "./data-source.js";

// env config
dotenv.config({ path: '../.env' });
const PORT = process.env.PORT || 5000

const app = express();

// middlewares
app.use(cors({
    origin: '*', // Allow all origins for development
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(specs));

// Use routers
app.use("/api", router);

// Health check endpoint
app.get("/health", (req, res) => {
    res.json({ status: "OK", message: "Repairs API is running" });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`API Documentation available at http://localhost:${PORT}/api-docs`);
    AppDataSource.initialize()
        .then(() => {
            console.log("🎉 DataSource initialized successfully!");
        })
        .catch(error => {
            console.error("❌ Error during DataSource initialization:", error);
        });
})
