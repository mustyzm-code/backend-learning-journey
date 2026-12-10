
import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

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
const roleMiddleware = (...allowedRoles) => {
    return (req, res, next) => {
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Forbidden"
            });
        }

        next();
    };
};

// LOGGER
const logger = (req, res, next) => {
    console.log(req.method + " " + req.url + " Request came");
    next();
};

app.use(logger);

// AUTHENTICATION MIDDLEWARE
const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const parts = authHeader?.split(" ");

        if (
            !parts ||
            parts.length !== 2 ||
            parts[0] !== "Bearer" ||
            !parts[1]
        ) {
            return res.status(401).json({
                message: "Invalid authorization header"
            });
        }

        const token = parts[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.token = token;
        req.user = decoded;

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
app.delete("/students/:id", authMiddleware, roleMiddleware("admin"), (req,res) => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id <= 0){
        return res.status(400).json({
            message:"Please sign a Number bigger than 0"
        })
    }
    const student = students.find(student => student.id === id)
    
    if(!student){
        return res.status(404).json({
            message:"student not found"
        })
    }
    const studentIndex = students.findIndex(
        student => student.id === id
    );
    
    students.splice(studentIndex, 1);
    return res.status(200).json({
        deletedStudent: student
    })

})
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

        const student = students.find(
            student => student.id === id
        );

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        const { name, age } = req.body;
        const studentClass = req.body.class;

        // Check whether at least one field was provided
        if (
            name === undefined &&
            age === undefined &&
            studentClass === undefined
        ) {
            return res.status(400).json({
                message: "No fields provided"
            });
        }

        // Validate name
        if (
            name !== undefined &&
            (typeof name !== "string" || !name.trim())
        ) {
            return res.status(400).json({
                message: "Invalid name"
            });
        }

        // Validate age
        if (
            age !== undefined &&
            (!Number.isInteger(age) || age <= 0)
        ) {
            return res.status(400).json({
                message: "Invalid age"
            });
        }

        // Validate class
        if (
            studentClass !== undefined &&
            (typeof studentClass !== "string" || !studentClass.trim())
        ) {
            return res.status(400).json({
                message: "Invalid class"
            });
        }

        // Update fields after all validations pass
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
            id: students.length + 1,
            name: name.trim(),
            age: age,
            class: studentClass.trim()
        };

        students.push(newStudent);

        return res.status(201).json({
            createdStudent: newStudent
        });
    }
);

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

// GET STUDENTS
app.get(
    "/students",
    authMiddleware,
    roleMiddleware("admin"),
    (req, res) => {
        return res.status(200).json({
            students: students
        });
    }
);

// SERVER
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
