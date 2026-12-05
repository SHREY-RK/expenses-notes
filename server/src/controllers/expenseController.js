const supabase = require("../config/supabase");

const createExpense = async (req, res) => {
    try {
        const { amount, category_id, description, spent_at } = req.body;

        // Validate required fields
        if (!amount || !category_id) {
            return res.status(400).json({
                success: false,
                message: "Amount and category are required"
            });
        }

        // Validate amount
        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Amount must be greater than zero"
            });
        }

        // Insert expense into Supabase
        const { data, error } = await supabase
            .from("expenses")
            .insert({
                user_id: null,
                amount: Number(amount),
                category_id,
                description: description || null,
                spent_at: spent_at || new Date().toISOString()
            })
            .select()
            .single();

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(201).json({
            success: true,
            message: "Expense added successfully",
            data
        });

    } catch (error) {
        console.error("Create expense error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = {
    createExpense
};
