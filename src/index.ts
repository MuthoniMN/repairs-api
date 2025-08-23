import "reflect-metadata"
import express from "express";
import cors from "cors";
import dotenv from "dotenv"

// env config
dotenv.config({ path: '../.env' });
const PORT = process.env.PORT || 5000

const app = express();

// middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded());

app.listen(PORT, () => console.log("Connected successfully!!"))