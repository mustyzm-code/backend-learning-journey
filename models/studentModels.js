import {students} from "../data/student.js"

export const findStudentById = (id) => {
    return students.find(student => student.id === id);
};
export const removeStudentById = (id) => {
    const studentIndex = students.findIndex(
        student => student.id === id
    );
    
    students.splice(studentIndex, 1)
};
export const getAllStudents = () => {
    return students
}

export const filterStudents = (filters) => {
    let result = [...students];

    const { minAge, maxAge, age, name, studentClass } = filters;

    if (minAge !== undefined) {
        result = result.filter(student => student.age >= minAge);
    }

    if (maxAge !== undefined) {
        result = result.filter(student => student.age <= maxAge);
    }

    if (age !== undefined) {
        result = result.filter(student => student.age === age);
    }

    if (studentClass?.trim()) {
        result = result.filter(
            student => student.class === studentClass.trim()
        );
    }

    if (name?.trim()) {
        result = result.filter(
            student => student.name.toLowerCase()
                .includes(name.trim().toLowerCase())
        );
    }

    return result;
};

export const sortStudents = (studentList, sortBy, order) => {
    return [...studentList].sort((a, b) => {
        if (a[sortBy] === b[sortBy]) return 0;

        if (order === "asc") {
            return a[sortBy] > b[sortBy] ? 1 : -1;
        }

        return a[sortBy] < b[sortBy] ? 1 : -1;
    });
};

export const addStudent = (studentData)=>{
    const { name, age, class: studentClass } = studentData;
    
    const newStudent = {
        id: Math.max(0, ...students.map(s => s.id)) + 1,
        name: name.trim(),
        age: age,
        class: studentClass.trim()
    };

    students.push(newStudent);
    return newStudent
}
export const paginateStudents = (studentList, page, limit) => {
    const startIndex = (page - 1) * limit;

    return {
        currentPage: page,
        limit,
        totalStudents: studentList.length,
        totalPages: Math.ceil(studentList.length / limit),
        students: studentList.slice(startIndex, startIndex + limit)
    };
};

export const updateStudentById = (id, updateData) => {
    const student= findStudentById(id)
    const { name, age } = updateData;
    const studentClass = updateData.class;
    if (name !== undefined) {
        student.name = name.trim();
    }

    if (age !== undefined) {
        student.age = age;
    }

    if (studentClass !== undefined) {
        student.class = studentClass.trim();
    }
    return student
};