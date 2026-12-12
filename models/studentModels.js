import pool from "../config/db.js";

export const findStudentById = async (id) => {
    const result = await pool.query(
        "SELECT * FROM school.students WHERE id = $1",
        [id]
    );

    return result.rows[0];
};


export const getAllStudents = async () => {
    const result = await pool.query(
        "SELECT * FROM school.students ORDER BY id ASC"
    );

    return result.rows;
};


export const addStudent = async (studentData) => {
    const { name, age, class_id } = studentData;

    const result = await pool.query(
        `INSERT INTO school.students (name, age, class_id)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [name.trim(), age, class_id]
    );

    return result.rows[0];
};


export const removeStudentById = async (id) => {
    const result = await pool.query(
        `DELETE FROM school.students
         WHERE id = $1
         RETURNING *`,
        [id]
    );

    return result.rows[0];
};


export const updateStudentById = async (id, updateData) => {
    const { name, age, class_id } = updateData;

    const result = await pool.query(
        `UPDATE school.students
         SET
            name = COALESCE($1, name),
            age = COALESCE($2, age),
            class_id = COALESCE($3, class_id)
         WHERE id = $4
         RETURNING *`,
        [
            name === undefined ? null : name.trim(),
            age === undefined ? null : age,
            class_id === undefined ? null : class_id,
            id
        ]
    );

    return result.rows[0];
};


export const getFilteredStudents = async ({
    filters,
    sortBy,
    order,
    page,
    limit
}) => {

    const allowedColumns = ["id", "name", "age", "class_id"];

    if (!allowedColumns.includes(sortBy)) {
        throw new Error("Invalid sort column");
    }

    const direction = order === "desc" ? "DESC" : "ASC";

    let query = "SELECT * FROM school.students WHERE 1=1";
    let countQuery = "SELECT COUNT(*) FROM school.students WHERE 1=1";

    const values = [];

    const { minAge, maxAge, age, name, class_id } = filters;

    if (minAge !== undefined) {
        values.push(minAge);
        query += ` AND age >= $${values.length}`;
        countQuery += ` AND age >= $${values.length}`;
    }

    if (maxAge !== undefined) {
        values.push(maxAge);
        query += ` AND age <= $${values.length}`;
        countQuery += ` AND age <= $${values.length}`;
    }

    if (age !== undefined) {
        values.push(age);
        query += ` AND age = $${values.length}`;
        countQuery += ` AND age = $${values.length}`;
    }

    if (class_id !== undefined) {
        values.push(class_id);
        query += ` AND class_id = $${values.length}`;
        countQuery += ` AND class_id = $${values.length}`;
    }

    if (name?.trim()) {
        values.push(`%${name.trim()}%`);
        query += ` AND name ILIKE $${values.length}`;
        countQuery += ` AND name ILIKE $${values.length}`;
    }

    const countResult = await pool.query(countQuery, values);

    const totalStudents = Number(countResult.rows[0].count);

    const offset = (page - 1) * limit;

    const paginationValues = [...values, limit, offset];

    query += ` ORDER BY ${sortBy} ${direction}`;
    query += ` LIMIT $${paginationValues.length - 1}`;
    query += ` OFFSET $${paginationValues.length}`;

    const result = await pool.query(query, paginationValues);

    return {
        currentPage: page,
        limit,
        totalStudents,
        totalPages: Math.ceil(totalStudents / limit),
        students: result.rows
    };
};