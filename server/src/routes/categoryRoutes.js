const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const router = express.Router();

const {
    getAllCategories,
    createCategory
} = require("../controllers/categoryController");

router.use(authMiddleware);

router.get("/", getAllCategories);
router.post("/", createCategory);

module.exports = router;