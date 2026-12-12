
import express from "express";

import {
    authMiddleware,
    roleMiddleware
} from "../middleware/authMiddleware.js";

import {
    deleteStudent,
    getAllStudents,
    getFilterStudents,
    getStudentById,
    createStudent,
    updateStudent
} from "../controllers/studentController.js";

const router = express.Router();
router.get("/allstudents", authMiddleware, roleMiddleware("admin"), getAllStudents)
// GET
router.get(
    "/",
    authMiddleware,
    roleMiddleware("admin"),
    getFilterStudents
);

router.get(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    getStudentById
);

// POST
router.post(
    "/",
    authMiddleware,
    roleMiddleware("admin"),
    createStudent
);

// PATCH
router.patch(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    updateStudent
);

// DELETE
router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    deleteStudent
);

export default router;
