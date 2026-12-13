import {
    updateStudentById,
    addStudent,
    findStudentById,
    removeStudentById,
    getAllStudents as getAllStudentsModel,
    getFilteredStudents
} from "../models/studentModels.js";
import upload from "../middleware/uploadMiddleware.js";
import { appError } from "../utils/appErrors.js";

export const uploadPhoto =async (req,res) => {
   try{
    if (!req.file){
        res.status(400).json({
            message:"Fotoğraf Yüklenmedi"
        })
    }

    res.status(200).json({
        message:"Profile upload is succesful",
        filename: req.file.filename,
        path: req.file.path
    })

   } 

   catch(err){
    res.status(500).json({
        message:err.message
    })
   }
}
export const updateStudent = async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return next(new appError("Invalid ID", 400));
        }

        const { name, age, class_id } = req.body;

        if (
            name === undefined &&
            age === undefined &&
            class_id === undefined
        ) {
            return next(new appError("No fields provided", 400));
        }

        if (name !== undefined && (typeof name !== "string" || !name.trim())) {
            return next(new appError("Invalid name", 400));
        }

        if (age !== undefined && (!Number.isInteger(age) || age <= 0)) {
            return next(new appError("Invalid age", 400));
        }

        if (
            class_id !== undefined &&
            (!Number.isInteger(class_id) || class_id <= 0)
        ) {
            return next(new appError("Invalid class_id", 400));
        }

        const updatedStudent = await updateStudentById(id, req.body);

        if (!updatedStudent) {
            return next(new appError("Student not found", 404));
        }

        return res.status(200).json({ updatedStudent });

    } catch (error) {
        next(error);
    }
};


export const deleteStudent = async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return next(new appError("Invalid ID", 400));
        }

        const deletedStudent = await removeStudentById(id);

        if (!deletedStudent) {
            return next(new appError("Student not found", 404));
        }

        return res.status(200).json({ deletedStudent });

    } catch (error) {
        next(error);
    }
};


export const getAllStudents = async (req, res, next) => {
    try {
        const students = await getAllStudentsModel();

        return res.status(200).json({ students });

    } catch (error) {
        next(error);
    }
};


export const getStudentById = async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return next(new appError("Invalid ID", 400));
        }

        const student = await findStudentById(id);

        if (!student) {
            return next(new appError("Student not found", 404));
        }

        return res.status(200).json({ student });

    } catch (error) {
        next(error);
    }
};


export const createStudent = async (req, res, next) => {
    try {
        const { name, age, class_id } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            !Number.isInteger(age) ||
            age <= 0 ||
            !Number.isInteger(class_id) ||
            class_id <= 0
        ) {
            return next(new appError("Invalid student information", 400));
        }

        const createdStudent = await addStudent(req.body);

        return res.status(201).json({ createdStudent });

    } catch (error) {
        next(error);
    }
};


export const getFilterStudents = async (req, res, next) => {
    try {
        // PAGINATION
        const page = req.query.page === undefined
            ? 1
            : Number(req.query.page);

        const limit = req.query.limit === undefined
            ? 10
            : Number(req.query.limit);

        if (!Number.isInteger(page) || page <= 0) {
            return next(new appError("Invalid page", 400));
        }

        if (!Number.isInteger(limit) || limit <= 0 || limit > 100) {
            return next(new appError("Invalid limit", 400));
        }

        // FILTER VALIDATION
        const { minAge, maxAge, age, name, class_id } = req.query;

        for (const [key, value] of Object.entries({
            minAge,
            maxAge,
            age,
            class_id
        })) {
            if (value !== undefined) {
                const parsed = Number(value);

                if (!Number.isInteger(parsed) || parsed <= 0) {
                    return next(new appError(`Invalid ${key}`, 400));
                }
            }
        }

        if (
            minAge !== undefined &&
            maxAge !== undefined &&
            Number(minAge) > Number(maxAge)
        ) {
            return next(new appError(
                "minAge cannot be greater than maxAge",
                400
            ));
        }

        // SORTING
        const allowedColumns = ["id", "name", "age", "class_id"];

        const sortBy = allowedColumns.includes(req.query.sortBy)
            ? req.query.sortBy
            : "id";

        const order = ["asc", "desc"].includes(
            req.query.order?.toLowerCase()
        )
            ? req.query.order.toLowerCase()
            : "asc";

        // FILTERS
        const filters = {
            minAge: minAge === undefined ? undefined : Number(minAge),
            maxAge: maxAge === undefined ? undefined : Number(maxAge),
            age: age === undefined ? undefined : Number(age),
            class_id: class_id === undefined ? undefined : Number(class_id),
            name
        };

        // DATABASE QUERY
        const result = await getFilteredStudents({
            filters,
            sortBy,
            order,
            page,
            limit
        });

        return res.status(200).json(result);

    } catch (error) {
        next(error);
    }
};