// app.js
import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import router from "./routes/studentRoutes.js";
import { authMiddleware, roleMiddleware } from "./middleware/authMiddleware.js";
import helmet from "helmet";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import logger from "./utils/logger.js";
import swaggerUi from "swagger-ui-express"
import swaggerSpec from "./config/swagger.js";
dotenv.config();
logger.info("Server started");
logger.warn("High memory usage");
logger.error("Database connection failed");
const app = express();
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.originalUrl}`);
    next();
});
app.use(express.json());
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(helmet());


app.use(cors({
    origin: "http://127.0.0.1:5500"
}));


app.use("/students", router);

const users = [];

// ADMIN
const adminPassword = await bcrypt.hash("admin123", 10);

users.push({
    id: 1,
    username: "admin",
    password: adminPassword,
    role: "admin"
});

// RATE LIMITER
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        status: "error",
        message: "Too many requests. Please try again later."
    }
});

// LOGGER


// ADMIN
app.get(
    "/admin",
    authMiddleware,
    roleMiddleware("admin"),
    authLimiter,
    (req, res) => {
        return res.status(200).json({
            message: "Welcome admin"
        });
    }
);

// REGISTER
app.post("/register", authLimiter, async (req, res) => {
    try {
        const { username, password } = req.body;

        if (
            typeof username !== "string" ||
            typeof password !== "string" ||
            !username.trim() ||
            !password.trim()
        ) {
            return res.status(400).json({
                message: "Please fill all the blanks"
            });
        }

        const cleanUsername = username.trim();

        const existingUser = users.find(
            user => user.username === cleanUsername
        );

        if (existingUser) {
            return res.status(409).json({
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        users.push({
            id: users.length + 1,
            username: cleanUsername,
            password: hashedPassword,
            role: "student"
        });

        return res.status(201).json({
            message: "Registration successful"
        });

    } catch (err) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
});

// LOGIN
app.post("/login", authLimiter, async (req, res) => {
    try {
        const { username, password } = req.body;

        if (
            typeof username !== "string" ||
            typeof password !== "string" ||
            !username.trim() ||
            !password.trim()
        ) {
            return res.status(400).json({
                message: "Please fill all the blanks"
            });
        }

        const cleanUsername = username.trim();

        const user = users.find(
            user => user.username === cleanUsername
        );

        if (!user) {
            return res.status(401).json({
                message: "Username or password is incorrect"
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Username or password is incorrect"
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                username: user.username,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        return res.status(200).json({
            token
        });

    } catch (err) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
});

// PROFILE
app.get("/profile", authMiddleware, (req, res) => {
    try {
        const userId = req.user.id;

        const user = users.find(
            user => user.id === userId
        );

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            id: user.id,
            username: user.username,
            role: user.role
        });

    } catch (err) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
});

// ERROR HANDLING
app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        status: err.status || "error",
        message: err.message
    });
});

export default app;