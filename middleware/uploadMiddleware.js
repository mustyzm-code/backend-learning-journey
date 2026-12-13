import multer from "multer";

const storage =multer.diskStorage({
    destination: (req, file, cb)=> {
        cb(null, "uploads/")
    },
    filename: (req,file,cb) => {
        cb(null, Date.now() + "-" + file.originalname)
    }
})



const upload = multer({
    storage,

    limits: {
        fileSize: 5 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Sadece JPEG, PNG ve WebP dosyaları yüklenebilir."));
        }
    }
});
export default upload