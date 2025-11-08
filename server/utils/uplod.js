
const multer = require("multer")
const path = require("path")

const storage = multer.diskStorage({
    filename: (req, file, cb) => {

        const fn = Date.now() + path.extname(file.originalname)
        cb(null, fn)
    }
})
exports.upload = multer({ storage }).single("hero")
// exports.profile = multer({ storage }).single("profile")

exports.uploadImage = multer({ storage }).fields([
    { name: "images", maxCount: 5 },

])