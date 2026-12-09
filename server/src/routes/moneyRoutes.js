const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const {
    createMoneyTransaction,
    getAllMoneyTransactions,
    addMoneyPayment
} = require("../controllers/moneyController");

router.use(authMiddleware)

// Create Credit or Debit transaction
router.post("/", createMoneyTransaction);

// Get all Credit and Debit transactions
router.get("/", getAllMoneyTransactions);

// Add a payment to a transaction
router.put("/:id/payment", addMoneyPayment);

module.exports = router;