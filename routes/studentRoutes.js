//studentRoutes.js
import { appError } from "../server.js";
import express from "express";
import {
    authMiddleware,
    roleMiddleware
} from "../middleware/authMiddleware.js";const router = express.Router();
import {students} from "../data/student.js"
router.delete("/:id", authMiddleware, roleMiddleware("admin"), (req,res) => {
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


router.post(
    "/",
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
router.get(
    "/",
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
router.patch(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    (req, res, next) => {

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
export default router;
