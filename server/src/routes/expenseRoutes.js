
const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");


const router = express.Router();

// const authMiddleware = require("../middleware/authMiddleware");

const {
    createExpense,
    getAllExpenses,
    updateExpense,
    deleteExpense
} = require("../controllers/expenseController");

router.use(authMiddleware);

// Get all expenses
router.get("/", getAllExpenses);

// CREATE expense
router.post("/", createExpense);

// Update an expense
router.put("/:id", updateExpense);

// Delete an expense
router.delete("/:id", deleteExpense);

module.exports = router;
