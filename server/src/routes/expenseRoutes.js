
const express = require("express");

const router = express.Router();

// const authMiddleware = require("../middleware/authMiddleware");

const {
    createExpense
} = require("../controllers/expenseController");

// CREATE expense
router.post("/", createExpense);

module.exports = router;
