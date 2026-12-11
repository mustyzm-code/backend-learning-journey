import {updateStudentById, createStudent,sortStudents, paginateStudents, filterStudents, findStudentById, removeStudentById, getAllStudents as getAllStudentsModel } from "../models/studentModels.js";
import { appError } from "../utils/appErrors.js";
export const updateStudent = (req,res, next) => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id <= 0) {
        return next(new appError("Invalid ID", 400))
    }

    const { name, age } = req.body;
    const studentClass = req.body.class;
     if (
                name === undefined &&
                age === undefined &&
                studentClass === undefined
            ) {
                return next(new appError("no fields provided", 400))
    
            }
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
            const student = updateStudentById(id, req.body)  
              if (!student) {
        return next(new appError("Student not found", 404))
    }
            return res.status(200).json({
                updatedStudent: student
            });}

export const deleteStudent = (req,res) => {
    const id = Number(req.params.id)
        if (!Number.isInteger(id) || id <= 0){
            return res.status(400).json({
                message:"Please sign a Number bigger than 0"
            })
        }
        const student = findStudentById(id)
        
        if(!student){
            return res.status(404).json({
                message:"student not found"
            })
        }
        removeStudentById(id)
        return res.status(200).json({
            deletedStudent: student
        })
    
}
export const getAllStudents = (req,res) => {
    const students = getAllStudentsModel()
    return res.status(200).json({
        students
    })

}
export const getStudentById = (req,res) => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id <= 0){
        return res.status(400).json({
            message:"Please sign a Number bigger than 0"
        })
    }
    const student = findStudentById(id)
    if(!student){
        return res.status(404).json({
            message:"student not found"
        })
    }
    return res.status(200).json({
        student
    })}


export const createStudent = (req,res) => {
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

            //hiç sorun yoksa
            res.status(201).json({
            createdStudent: addStudent(req.body)
            })
    


}
export const getFilterStudents = (req,res ) =>{
            // PAGINATION
            const page = req.query.page === undefined
                ? 1
                : Number(req.query.page);
    
            const limit = req.query.limit === undefined
                ? 10
                : Number(req.query.limit);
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
                const maxAge = req.query.maxAge
                const minAge = req.query.minAge
                const age = req.query.age
                if (maxAge !== undefined) {
                    const parsedMaxAge = Number(maxAge);
        
                    if (!Number.isInteger(parsedMaxAge) || parsedMaxAge <= 0) {
                        return res.status(400).json({
                            message: "Invalid maxAge"
                        });
                    }
    
                }
                if (age !== undefined) {
                    const parsedAge = Number(age);
        
                    if (!Number.isInteger(parsedAge) || parsedAge <= 0) {
                        return res.status(400).json({
                            message: "Invalid age"
                        });
                    }}
                // MIN AGE
                if (minAge !== undefined) {
                    const parsedMinAge = Number(minAge);
        
                    if (!Number.isInteger(parsedMinAge) || parsedMinAge <= 0) {
                        return res.status(400).json({
                            message: "Invalid minAge"
                        });
                    };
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
            const students = filterStudents(req.query)
            const results = sortStudents(students, sortBy, order)
            
            
    
            return res.status(200).json(paginateStudents(results, page, limit));
}