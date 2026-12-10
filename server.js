
import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

if (!process.env.JWT_SECRET) {
    console.error("FATAL ERROR: JWT_SECRET is not defined.");
    process.exit(1);
}

const app = express();
app.use(express.json());

const users = [];

const students = [
    { id: 1, name: "Ahmet", age: 15, class: "9-A" },
    { id: 2, name: "Mehmet", age: 16, class: "10-B" }
];

// ID GENERATOR
const getNextId = (list) => {
    if (list.length === 0) return 1;
    return Math.max(...list.map(item => item.id)) + 1;
};

// ADMIN
const adminPassword = await bcrypt.hash("admin123", 10);

users.push({
    id: getNextId(users),
    username: "admin",
    password: adminPassword,
    role: "admin"
});

// LOGGER
const logger = (req, res, next) => {
    console.log(`${req.method} ${req.url} Request came`);
    next();
};

app.use(logger);

// ROLE MIDDLEWARE
const roleMiddleware = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Forbidden"
            });
        }

        next();
    };
};

// AUTH MIDDLEWARE
const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                message: "Authorization header missing"
            });
        }

        const parts = authHeader.split(" ");

        if (
            parts.length !== 2 ||
            parts[0] !== "Bearer" ||
            !parts[1]
        ) {
            return res.status(401).json({
                message: "Invalid authorization header"
            });
        }

        const decoded = jwt.verify(
            parts[1],
            process.env.JWT_SECRET
        );

        req.user = decoded;
        req.token = parts[1];

        next();

    } catch (err) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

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

        if (cleanUsername.length < 3 || /\s/.test(cleanUsername)) {
            return res.status(400).json({
                message: "Username must be at least 3 characters and contain no spaces"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters"
            });
        }

        const existingUser = users.find(
            user => user.username.toLowerCase() === cleanUsername.toLowerCase()
        );

        if (existingUser) {
            return res.status(409).json({
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = {
            id: getNextId(users),
            username: cleanUsername,
            password: hashedPassword,
            role: "student"
        };

        users.push(newUser);

        return res.status(201).json({
            message: "Registration successful"
        });

    } catch (err) {
        console.error(err);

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

        const user = users.find(
            user => user.username.toLowerCase() === username.trim().toLowerCase()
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
        console.error(err);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
});

// CREATE STUDENT
app.post(
    "/students",
    authMiddleware,
    roleMiddleware("admin"),
    (req, res) => {
        const { name, age, class: studentClass } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            !Number.isInteger(age) ||
            age <= 0 ||
            typeof studentClass !== "string" ||
            !studentClass.trim()
        ) {
            return res.status(400).json({
                message: "Invalid student information"
            });
        }

        const newStudent = {
            id: getNextId(students),
            name: name.trim(),
            age,
            class: studentClass.trim()
        };

        students.push(newStudent);

        return res.status(201).json({
            createdStudent: newStudent
        });
    }
);

// GET STUDENTS
app.get(
    "/students",
    authMiddleware,
    roleMiddleware("admin"),
    (req, res) => {
        return res.status(200).json({
            students
        });
    }
);

// PATCH STUDENT
app.patch(
    "/students/:id",
    authMiddleware,
    roleMiddleware("admin"),
    (req, res) => {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid student ID"
            });
        }

        if (
            !req.body ||
            typeof req.body !== "object" ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                message: "Invalid request body"
            });
        }

        const student = students.find(
            student => student.id === id
        );

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        const { name, age, class: studentClass } = req.body;

        if (
            name === undefined &&
            age === undefined &&
            studentClass === undefined
        ) {
            return res.status(400).json({
                message: "No fields provided"
            });
        }

        if (
            name !== undefined &&
            (typeof name !== "string" || !name.trim())
        ) {
            return res.status(400).json({
                message: "Invalid name"
            });
        }

        if (
            age !== undefined &&
            (!Number.isInteger(age) || age <= 0)
        ) {
            return res.status(400).json({
                message: "Invalid age"
            });
        }

        if (
            studentClass !== undefined &&
            (typeof studentClass !== "string" || !studentClass.trim())
        ) {
            return res.status(400).json({
                message: "Invalid class"
            });
        }

        if (name !== undefined) {
            student.name = name.trim();
        }

        if (age !== undefined) {
            student.age = age;
        }

        if (studentClass !== undefined) {
            student.class = studentClass.trim();
        }

        return res.status(200).json({
            updatedStudent: student
        });
    }
);

// PROFILE
app.get("/profile", authMiddleware, (req, res) => {
    const user = users.find(
        user => user.id === req.user.id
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
});

// SERVER
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
