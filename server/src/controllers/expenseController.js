
const createExpense = async (req, res) => {
    try {
        const { amount, category_id, description, spent_at } = req.body;

        if (!amount || !category_id) {
            return res.status(400).json({
                success: false,
                message: "Amount and category are required"
            });
        }

        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Amount must be greater than zero"
            });
        }

        const { data, error } = await req.supabase
            .from("expenses")
            .insert({
                user_id: req.user.id,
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


const getAllExpenses = async (req, res) => {
    try {
        const { data, error } = await req.supabase
            .from("expenses")
            .select(`
                id,
                amount,
                description,
                spent_at,
                created_at,
                category_id,
                categories (
                    name,
                    icon
                )
            `)
            .eq("user_id", req.user.id)
            .order("spent_at", { ascending: false });

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(200).json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        console.error("Get expenses error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


const updateExpense = async (req, res) => {
    try {
        const { id } = req.params;
        const { amount, category_id, description, spent_at } = req.body;

        if (
            amount !== undefined &&
            (!Number.isFinite(Number(amount)) || Number(amount) <= 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Amount must be greater than zero"
            });
        }

        const { data, error } = await req.supabase
            .from("expenses")
            .update({
                ...(amount !== undefined && { amount: Number(amount) }),
                ...(category_id !== undefined && { category_id }),
                ...(description !== undefined && { description }),
                ...(spent_at !== undefined && { spent_at }),
                updated_at: new Date().toISOString()
            })
            .eq("id", id)
            .eq("user_id", req.user.id)
            .select()
            .single();

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(200).json({
            success: true,
            message: "Expense updated successfully",
            data
        });

    } catch (error) {
        console.error("Update expense error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


const deleteExpense = async (req, res) => {
    try {
        const { id } = req.params;

        const { data, error } = await req.supabase
            .from("expenses")
            .delete()
            .eq("id", id)
            .eq("user_id", req.user.id)
            .select()
            .single();

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(200).json({
            success: true,
            message: "Expense deleted successfully",
            data
        });

    } catch (error) {
        console.error("Delete expense error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


module.exports = {
    createExpense,
    getAllExpenses,
    updateExpense,
    deleteExpense
};
