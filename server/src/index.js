
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

const expenseRoutes = require("./routes/expenseRoutes");
const moneyRoutes = require("./routes/moneyRoutes");
const categoryRoutes = require("./routes/categoryRoutes");

app.use(cors({
    origin: process.env.CLIENT_URL
}));

app.use(express.json());

app.use("/api/expenses", expenseRoutes);
app.use("/api/money", moneyRoutes);
app.use("/api/categories", categoryRoutes);

// Health check API
app.get("/api/health", (req, res) => {
    console.log("HEALTH ROUTE HIT");

    res.status(200).json({
        success: true,
        message: "Expense Tracker API is running!"
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
