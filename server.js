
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
            return next(new appError("Invalid ID", 400))
        }

        const student = students.find(
            student => student.id === id
        );

        if (!student) {
            return next(new appError("Student not found", 404))
        }

        const { name, age } = req.body;
        const studentClass = req.body.class;

        // Check whether at least one field was provided
        if (
            name === undefined &&
            age === undefined &&
            studentClass === undefined
        ) {
            return next(new appError("no fields provided", 400))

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

        let filterStudents = [...students];

        // PAGINATION
        const page = req.query.page === undefined
            ? 1
            : Number(req.query.page);

        const limit = req.query.limit === undefined
            ? 10
            : Number(req.query.limit);

        // SORTING
        const sortBy = ["name", "age", "class"].includes(
            req.query.sortBy?.toLowerCase()
        )
            ? req.query.sortBy.toLowerCase()
            : "name";

        const order = ["asc", "desc"].includes(
            req.query.order?.toLowerCase()
        )
            ? req.query.order.toLowerCase()
            : "asc";

        // FILTERS
        const maxAge = req.query.maxAge;
        const minAge = req.query.minAge;
        const studentClass = req.query.class;
        const age = req.query.age;
        const name = req.query.name;

        // VALIDATION
        if (!Number.isInteger(page) || page <= 0) {
            return res.status(400).json({
                message: "Invalid page"
            });
        }

        if (!Number.isInteger(limit) || limit <= 0) {
            return res.status(400).json({
                message: "Invalid limit"
            });
        }

        // MAX AGE
        if (maxAge !== undefined) {
            const parsedMaxAge = Number(maxAge);

            if (!Number.isInteger(parsedMaxAge) || parsedMaxAge <= 0) {
                return res.status(400).json({
                    message: "Invalid maxAge"
                });
            }

            filterStudents = filterStudents.filter(
                student => student.age <= parsedMaxAge
            );
        }

        // MIN AGE
        if (minAge !== undefined) {
            const parsedMinAge = Number(minAge);

            if (!Number.isInteger(parsedMinAge) || parsedMinAge <= 0) {
                return res.status(400).json({
                    message: "Invalid minAge"
                });
            }

            filterStudents = filterStudents.filter(
                student => student.age >= parsedMinAge
            );
        }

        // AGE RANGE VALIDATION
        if (
            minAge !== undefined &&
            maxAge !== undefined &&
            Number(minAge) > Number(maxAge)
        ) {
            return res.status(400).json({
                message: "minAge cannot be greater than maxAge"
            });
        }

        // CLASS FILTER
        if (studentClass && studentClass.trim()) {
            filterStudents = filterStudents.filter(
                student => student.class === studentClass.trim()
            );
        }

        // EXACT AGE FILTER
        if (age !== undefined) {
            const parsedAge = Number(age);

            if (!Number.isInteger(parsedAge) || parsedAge <= 0) {
                return res.status(400).json({
                    message: "Invalid age"
                });
            }

            filterStudents = filterStudents.filter(
                student => student.age === parsedAge
            );
        }

        // NAME FILTER
        if (name && name.trim()) {
            filterStudents = filterStudents.filter(
                student => student.name
                    .toLowerCase()
                    .includes(name.trim().toLowerCase())
            );
        }

        // SORTING
        filterStudents.sort((a, b) => {
            if (a[sortBy] === b[sortBy]) return 0;

            if (order === "asc") {
                return a[sortBy] > b[sortBy] ? 1 : -1;
            }

            return a[sortBy] < b[sortBy] ? 1 : -1;
        });

        // PAGINATION RESULT
        const startIndex = (page - 1) * limit;

        const result = filterStudents.slice(
            startIndex,
            startIndex + limit
        );

        return res.status(200).json({
            currentPage: page,
            limit: limit,
            totalStudents: filterStudents.length,
            totalPages: Math.ceil(filterStudents.length / limit),
            sortBy: sortBy,
            order: order,
            students: result
        });
    }
);
class appError extends Error{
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