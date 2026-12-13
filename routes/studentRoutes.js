import express from "express";
import upload from "../middleware/uploadMiddleware.js";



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
    updateStudent,
    uploadPhoto
} from "../controllers/studentController.js";

const router = express.Router();

router.post("/:id/profile-photo",authMiddleware, roleMiddleware("admin"), upload.single("profilePhoto"),uploadPhoto ,(req,res) => {


})


/**
 * @swagger
 * tags:
 *   name: Students
 *   description: Öğrenci yönetimi işlemleri
 */

/**
 * @swagger
 * /students/allstudents:
 *   get:
 *     summary: Tüm öğrencileri listeler
 *     tags: [Students]
 *     responses:
 *       200:
 *         description: Öğrenciler başarıyla listelendi
 *       401:
 *         description: Yetkisiz erişim
 *       403:
 *         description: Admin yetkisi gerekli
 */
router.get(
    "/allstudents",
    authMiddleware,
    roleMiddleware("admin"),
    getAllStudents
);

/**
 * @swagger
 * /students:
 *   get:
 *     summary: Filtrelenmiş öğrencileri listeler
 *     tags: [Students]
 *     responses:
 *       200:
 *         description: Öğrenciler başarıyla listelendi
 *       401:
 *         description: Yetkisiz erişim
 *       403:
 *         description: Admin yetkisi gerekli
 */
router.get(
    "/",
    authMiddleware,
    roleMiddleware("admin"),
    getFilterStudents
);

/**
 * @swagger
 * /students/{id}:
 *   get:
 *     summary: ID ile öğrenci getirir
 *     tags: [Students]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Öğrencinin ID numarası
 *     responses:
 *       200:
 *         description: Öğrenci başarıyla bulundu
 *       400:
 *         description: Geçersiz ID
 *       401:
 *         description: Yetkisiz erişim
 *       404:
 *         description: Öğrenci bulunamadı
 */
router.get(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    getStudentById
);

/**
 * @swagger
 * /students:
 *   post:
 *     summary: Yeni öğrenci oluşturur
 *     tags: [Students]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - age
 *             properties:
 *               name:
 *                 type: string
 *                 example: Ahmet Yılmaz
 *               age:
 *                 type: integer
 *                 example: 16
 *     responses:
 *       201:
 *         description: Öğrenci başarıyla oluşturuldu
 *       400:
 *         description: Geçersiz veri
 *       401:
 *         description: Yetkisiz erişim
 */
router.post(
    "/",
    authMiddleware,
    roleMiddleware("admin"),
    createStudent
);

/**
 * @swagger
 * /students/{id}:
 *   patch:
 *     summary: Öğrenci bilgilerini günceller
 *     tags: [Students]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Öğrencinin ID numarası
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Mehmet Yılmaz
 *               age:
 *                 type: integer
 *                 example: 17
 *     responses:
 *       200:
 *         description: Öğrenci başarıyla güncellendi
 *       400:
 *         description: Geçersiz veri
 *       401:
 *         description: Yetkisiz erişim
 *       404:
 *         description: Öğrenci bulunamadı
 */
router.patch(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    updateStudent
);

/**
 * @swagger
 * /students/{id}:
 *   delete:
 *     summary: Öğrenciyi siler
 *     tags: [Students]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Silinecek öğrencinin ID numarası
 *     responses:
 *       200:
 *         description: Öğrenci başarıyla silindi
 *       401:
 *         description: Yetkisiz erişim
 *       404:
 *         description: Öğrenci bulunamadı
 */
router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("admin"),
    deleteStudent
);

export default router;