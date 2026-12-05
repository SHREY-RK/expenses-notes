
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const supabase = require("./config/supabase");

const app = express();

const expenseRoutes = require("./routes/expenseRoutes");

app.use(cors({
    origin: process.env.CLIENT_URL
}));

app.use(express.json());

// app.use((req, res, next) => {
//     console.log("INCOMING REQUEST:", req.method, req.url);
//     next();
// });

// app.use("/api/expenses", (req, res, next) => {
//     console.log("EXPENSE ROUTE HIT:", req.method, req.originalUrl);
//     next();
// });
app.use("/api/expenses", expenseRoutes);

// Health check API
app.get("/api/health", (req, res) => {
    console.log("HEALTH ROUTE HIT");
    res.status(200).json({
        success: true,
        message: "Expense Tracker API is running!"
    });
});

// Get all expense categories
app.get("/api/categories", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("categories")
            .select("id, name, icon")
            .order("name");

        if (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }

        res.status(200).json({
            success: true,
            data: data
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
