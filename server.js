//server.js 
import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import router from "./routes/studentRoutes.js"
app.use("/students", studentRoutes)
dotenv.config();

const app = express();
app.use(express.json());

const users = [];

const students = [
    {
        id: 1,
        name: "Ahmet",
        age: 15,
        class: "9-A"
    },
    {
        id: 2,
        name: "Mehmet",
        age: 16,
        class: "10-B"
    }
];

// ADMIN
const adminPassword = await bcrypt.hash("admin123", 10);

users.push({
    id: 1,
    username: "admin",
    password: adminPassword,
    role: "admin"
});

// ROLE MIDDLEWARE


// LOGGER
const logger = (req, res, next) => {
    console.log(req.method + " " + req.url + " Request came");
    next();
};

app.use(logger);




// STUDENT ROUTE
app.get(
    "/student",
    authMiddleware,
    roleMiddleware("student", "admin"),
    (req, res) => {
        return res.status(200).json({
            message: "Welcome student"
        });
    }
);

// ADMIN ROUTE
app.get(
    "/admin",
    authMiddleware,
    roleMiddleware("admin"),
    (req, res) => {
        return res.status(200).json({
            message: "Welcome admin"
        });
    }
);

// REGISTER
app.post("/register", async (req, res) => {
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
app.post("/login", async (req, res) => {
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

// PATCH STUDENT


// CREATE STUDENT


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

export class appError extends Error{
    constructor (message, statusCode){
        super(message)
        this.statusCode = statusCode
        this.status= "fail"
    }
}

app.get("/students/error", async (req,res,next) => {
    next(new appError("Internal Server Error", 500))


})



//error handling
app.use((err, req, res, next) => {
    const statusCode = err.statusCode ||500
    res.status(statusCode).json({
        status: err.status || "error",
        message:err.message


    })


})




// SERVER
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});